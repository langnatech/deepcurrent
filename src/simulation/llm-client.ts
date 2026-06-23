import { GoogleGenAI } from "@google/genai";
import { AgentState, LLMProviderId } from "../types";
import { SIMULATION_CONFIG } from "./config";
import { getProviderDefinition } from "./providers/registry";
import {
  getProviderCredential,
  isProviderConfigured,
  hasAnyProviderConfigured,
  isValidKey,
} from "./provider-credentials-store";

export interface ResolvedLLMTarget {
  provider: LLMProviderId;
  model: string;
  apiKey: string;
  baseUrl?: string;
  deploymentName?: string;
}

const googleClients = new Map<string, GoogleGenAI>();

function llmAbortSignal(): AbortSignal {
  return AbortSignal.timeout(SIMULATION_CONFIG.llmTimeoutMs);
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function resolveModelId(agent: AgentState): string {
  if (!agent.boundModel || agent.boundModel === "custom") {
    return agent.customModelName?.trim() || "";
  }
  return agent.boundModel.trim();
}

export function resolveAgentLLMTarget(agent: AgentState): ResolvedLLMTarget | null {
  const provider = agent.boundProvider;
  const model = resolveModelId(agent);
  if (!provider || !model) return null;

  let apiKey = agent.boundApiKey?.trim() || "";
  let baseUrl = agent.boundBaseUrl?.trim() || "";
  let deploymentName = agent.boundDeploymentName?.trim() || "";

  const stored = getProviderCredential(provider);
  if (!isValidKey(apiKey)) {
    apiKey = stored?.apiKey || "";
  }
  if (!baseUrl) baseUrl = stored?.baseUrl || "";
  if (!deploymentName) deploymentName = stored?.deploymentName || "";

  const def = getProviderDefinition(provider);
  if (!baseUrl && def.defaultBaseUrl) baseUrl = def.defaultBaseUrl;

  if (!isValidKey(apiKey)) return null;
  if (provider === "azure-openai" && !deploymentName && model) {
    deploymentName = model;
  }

  return { provider, model, apiKey, baseUrl: baseUrl || undefined, deploymentName: deploymentName || undefined };
}

export function resolveJudgeLLMTarget(
  judgeProvider: LLMProviderId | undefined,
  judgeModel: string | undefined,
  fallbackAgent?: AgentState
): ResolvedLLMTarget | null {
  if (judgeProvider && judgeModel && isProviderConfigured(judgeProvider)) {
    const stored = getProviderCredential(judgeProvider)!;
    const def = getProviderDefinition(judgeProvider);
    return {
      provider: judgeProvider,
      model: judgeModel,
      apiKey: stored.apiKey,
      baseUrl: stored.baseUrl || def.defaultBaseUrl || undefined,
      deploymentName: stored.deploymentName,
    };
  }
  if (fallbackAgent) return resolveAgentLLMTarget(fallbackAgent);
  return null;
}

export function isAgentLLMReady(agent: AgentState): boolean {
  return !!agent.boundProvider && !!agent.boundModel && resolveAgentLLMTarget(agent) !== null;
}

export { hasAnyProviderConfigured, isProviderConfigured };

export function invalidateLLMClientCache(): void {
  googleClients.clear();
}

async function generateGoogleJson(target: ResolvedLLMTarget, systemPrompt: string): Promise<string> {
  let client = googleClients.get(target.apiKey);
  if (!client) {
    client = new GoogleGenAI({
      apiKey: target.apiKey,
      httpOptions: { headers: { "User-Agent": "deepcurrent-simulation" } },
    });
    googleClients.set(target.apiKey, client);
  }

  const res = await client.models.generateContent({
    model: target.model,
    contents: "Produce your decision trace for this simulation round. Output JSON only.",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      temperature: 0.75,
      abortSignal: llmAbortSignal(),
    },
  });
  return res.text || "{}";
}

async function generateOpenAICompatibleJson(
  target: ResolvedLLMTarget,
  systemPrompt: string,
  extraHeaders?: Record<string, string>
): Promise<string> {
  const base = trimSlash(target.baseUrl || "https://api.openai.com/v1");
  const url = `${base}/chat/completions`;

  const res = await fetch(url, {
    method: "POST",
    signal: llmAbortSignal(),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${target.apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model: target.model,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: "Respond with a single valid JSON object only. No markdown fences.",
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.75,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI-compatible API error ${res.status}: ${errText.slice(0, 400)}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || "{}";
}

async function generateAzureJson(target: ResolvedLLMTarget, systemPrompt: string): Promise<string> {
  const base = trimSlash(target.baseUrl || "");
  if (!base) throw new Error("Azure OpenAI 需要配置 Base URL。");
  const deployment = target.deploymentName || target.model;
  const url = `${base}/openai/deployments/${encodeURIComponent(deployment)}/chat/completions?api-version=2024-02-15-preview`;

  const res = await fetch(url, {
    method: "POST",
    signal: llmAbortSignal(),
    headers: {
      "Content-Type": "application/json",
      "api-key": target.apiKey,
    },
    body: JSON.stringify({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Respond with a single valid JSON object only." },
      ],
      response_format: { type: "json_object" },
      temperature: 0.75,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Azure OpenAI error ${res.status}: ${errText.slice(0, 400)}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || "{}";
}

async function generateAnthropicJson(target: ResolvedLLMTarget, systemPrompt: string): Promise<string> {
  const base = trimSlash(target.baseUrl || "https://api.anthropic.com");
  const url = `${base}/v1/messages`;

  const res = await fetch(url, {
    method: "POST",
    signal: llmAbortSignal(),
    headers: {
      "Content-Type": "application/json",
      "x-api-key": target.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: target.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: "Respond with a single valid JSON object only. No markdown fences.",
        },
      ],
      temperature: 0.75,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${errText.slice(0, 400)}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content?.find((c) => c.type === "text")?.text || "{}";
  return text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
}

export interface JsonCompletionResult {
  text: string;
  latencyMs: number;
}

export async function generateJsonCompletion(
  target: ResolvedLLMTarget,
  systemPrompt: string
): Promise<JsonCompletionResult> {
  const started = performance.now();
  let text: string;
  switch (target.provider) {
    case "google":
      text = await generateGoogleJson(target, systemPrompt);
      break;
    case "openai":
      text = await generateOpenAICompatibleJson(target, systemPrompt);
      break;
    case "openrouter":
      text = await generateOpenAICompatibleJson(target, systemPrompt, {
        "HTTP-Referer": "https://deepcurrent.local",
        "X-Title": "Project DeepCurrent",
      });
      break;
    case "azure-openai":
      text = await generateAzureJson(target, systemPrompt);
      break;
    case "anthropic":
      text = await generateAnthropicJson(target, systemPrompt);
      break;
    default:
      throw new Error(`Unsupported provider: ${target.provider}`);
  }
  return { text, latencyMs: Math.round(performance.now() - started) };
}
