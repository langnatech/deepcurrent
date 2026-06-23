import { LLMProviderId, ProviderModelPreset } from "../../types";
import { getProviderDefinition } from "./registry";
import { getProviderCredential, isProviderConfigured } from "../provider-credentials-store";

const CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheEntry {
  fetchedAt: number;
  models: ProviderModelPreset[];
}

const modelCache = new Map<LLMProviderId, CacheEntry>();

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function sortByLabel(models: ProviderModelPreset[]): ProviderModelPreset[] {
  return [...models].sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
}

/** Prefer newer Gemini revisions (e.g. gemini-2.5 before gemini-2.0). */
function sortGoogleModels(models: ProviderModelPreset[]): ProviderModelPreset[] {
  const versionKey = (id: string): number[] => {
    const nums = id.toLowerCase().match(/\d+(?:\.\d+)?/g);
    return nums ? nums.map(Number) : [0];
  };

  return [...models].sort((a, b) => {
    const av = versionKey(a.id);
    const bv = versionKey(b.id);
    const len = Math.max(av.length, bv.length);
    for (let i = 0; i < len; i++) {
      const diff = (bv[i] ?? 0) - (av[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return b.id.localeCompare(a.id);
  });
}

const OPENROUTER_PRIORITY_PREFIXES = [
  "google/gemini-",
  "openai/gpt-",
  "anthropic/claude-",
  "meta-llama/",
  "deepseek/",
];

function sortOpenRouterModels(
  items: { model: ProviderModelPreset; created?: number; promptPrice: number }[]
): ProviderModelPreset[] {
  return items
    .sort((a, b) => {
      const tier = (id: string) => {
        const idx = OPENROUTER_PRIORITY_PREFIXES.findIndex((p) => id.startsWith(p));
        return idx === -1 ? OPENROUTER_PRIORITY_PREFIXES.length : idx;
      };
      const tierDiff = tier(a.model.id) - tier(b.model.id);
      if (tierDiff !== 0) return tierDiff;
      if (a.created !== undefined && b.created !== undefined && a.created !== b.created) {
        return b.created - a.created;
      }
      if (a.promptPrice !== b.promptPrice) return a.promptPrice - b.promptPrice;
      return a.model.label.localeCompare(b.model.label, undefined, { sensitivity: "base" });
    })
    .map((item) => item.model);
}

function dedupeById(models: ProviderModelPreset[]): ProviderModelPreset[] {
  const seen = new Set<string>();
  const out: ProviderModelPreset[] = [];
  for (const m of models) {
    if (!m.id || seen.has(m.id)) continue;
    seen.add(m.id);
    out.push(m);
  }
  return out;
}

async function fetchGoogleModels(apiKey: string): Promise<ProviderModelPreset[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Models API ${res.status}: ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    models?: {
      name?: string;
      displayName?: string;
      supportedGenerationMethods?: string[];
    }[];
  };

  const models: ProviderModelPreset[] = [];
  for (const item of data.models || []) {
    const rawName = item.name || "";
    const id = rawName.replace(/^models\//, "");
    if (!id) continue;

    const methods = item.supportedGenerationMethods || [];
    if (methods.length > 0 && !methods.includes("generateContent")) continue;

    const lower = id.toLowerCase();
    if (
      lower.includes("embedding") ||
      lower.includes("aqa") ||
      lower.includes("imagen") ||
      lower.includes("veo") ||
      lower.includes("tts") ||
      lower.includes("live")
    ) {
      continue;
    }

    models.push({
      id,
      label: item.displayName?.trim() || id,
    });
  }

  return sortGoogleModels(dedupeById(models));
}

async function fetchOpenAICompatibleModels(
  baseUrl: string,
  apiKey: string,
  filter?: (id: string) => boolean
): Promise<ProviderModelPreset[]> {
  const url = `${trimSlash(baseUrl)}/models`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI-compatible Models API ${res.status}: ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as { data?: { id: string }[] };
  const models: ProviderModelPreset[] = [];

  for (const item of data.data || []) {
    const id = item.id?.trim();
    if (!id) continue;
    if (filter && !filter(id)) continue;
    models.push({ id, label: id });
  }

  return sortByLabel(dedupeById(models));
}

function isOpenAIChatModel(id: string): boolean {
  const lower = id.toLowerCase();
  if (lower.includes("instruct") || lower.includes("realtime") || lower.includes("audio")) return false;
  if (lower.includes("embedding") || lower.includes("whisper") || lower.includes("tts")) return false;
  if (lower.includes("dall-e") || lower.includes("davinci") || lower.includes("babbage")) return false;
  return (
    lower.startsWith("gpt-") ||
    lower.startsWith("o1") ||
    lower.startsWith("o3") ||
    lower.startsWith("o4") ||
    lower.startsWith("chatgpt-")
  );
}

async function fetchAnthropicModels(apiKey: string, baseUrl?: string): Promise<ProviderModelPreset[]> {
  const base = trimSlash(baseUrl || "https://api.anthropic.com");
  const models: ProviderModelPreset[] = [];
  let afterId: string | undefined;

  for (let page = 0; page < 20; page++) {
    const params = new URLSearchParams({ limit: "1000" });
    if (afterId) params.set("after_id", afterId);

    const res = await fetch(`${base}/v1/models?${params}`, {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Anthropic Models API ${res.status}: ${text.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      data?: { id: string; display_name?: string }[];
      has_more?: boolean;
      last_id?: string;
    };

    for (const item of data.data || []) {
      if (!item.id) continue;
      models.push({
        id: item.id,
        label: item.display_name?.trim() || item.id,
      });
    }

    if (!data.has_more || !data.last_id) break;
    afterId = data.last_id;
  }

  return sortByLabel(dedupeById(models));
}

async function fetchAzureDeployments(apiKey: string, baseUrl: string): Promise<ProviderModelPreset[]> {
  const base = trimSlash(baseUrl);
  const url = `${base}/openai/deployments?api-version=2024-10-01-preview`;
  const res = await fetch(url, {
    headers: { "api-key": apiKey },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Azure OpenAI Deployments API ${res.status}: ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    data?: { id?: string; model?: string; status?: string }[];
  };

  const models: ProviderModelPreset[] = [];
  for (const item of data.data || []) {
    const id = item.id?.trim();
    if (!id) continue;
    const modelName = item.model?.trim();
    models.push({
      id,
      label: modelName ? `${id} (${modelName})` : id,
    });
  }

  return sortByLabel(dedupeById(models));
}

async function fetchOpenRouterModels(apiKey?: string): Promise<ProviderModelPreset[]> {
  const headers: Record<string, string> = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch("https://openrouter.ai/api/v1/models", { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenRouter Models API ${res.status}: ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    data?: {
      id: string;
      name?: string;
      architecture?: { modality?: string };
      pricing?: { prompt?: string };
      created?: number;
    }[];
  };

  const items: { model: ProviderModelPreset; created?: number; promptPrice: number }[] = [];
  for (const item of data.data || []) {
    const id = item.id?.trim();
    if (!id) continue;
    const modality = item.architecture?.modality || "";
    if (modality && !modality.includes("text")) continue;
    const promptPrice = Number.parseFloat(item.pricing?.prompt ?? "NaN");
    items.push({
      model: {
        id,
        label: item.name?.trim() || id,
      },
      created: item.created,
      promptPrice: Number.isFinite(promptPrice) ? promptPrice : Number.POSITIVE_INFINITY,
    });
  }

  return sortOpenRouterModels(items);
}

export function invalidateProviderModelCache(providerId?: LLMProviderId): void {
  if (providerId) {
    modelCache.delete(providerId);
  } else {
    modelCache.clear();
  }
}

export interface ProviderModelsResult {
  models: ProviderModelPreset[];
  cached: boolean;
  /** True when live fetch failed and an older cache entry was returned. */
  stale?: boolean;
}

async function loadModelsFromProvider(
  providerId: LLMProviderId,
  cred: ReturnType<typeof getProviderCredential>
): Promise<ProviderModelPreset[]> {
  const def = getProviderDefinition(providerId);

  switch (providerId) {
    case "google": {
      if (!cred?.apiKey) {
        throw new Error("请先保存 Google AI API 密钥，再拉取官方模型列表。");
      }
      return fetchGoogleModels(cred.apiKey);
    }
    case "openai": {
      if (!cred?.apiKey) {
        throw new Error("请先保存 OpenAI API 密钥，再拉取官方模型列表。");
      }
      const base = cred.baseUrl || def.defaultBaseUrl || "https://api.openai.com/v1";
      return fetchOpenAICompatibleModels(base, cred.apiKey, isOpenAIChatModel);
    }
    case "anthropic": {
      if (!cred?.apiKey) {
        throw new Error("请先保存 Anthropic API 密钥，再拉取官方模型列表。");
      }
      return fetchAnthropicModels(cred.apiKey, cred.baseUrl || def.defaultBaseUrl);
    }
    case "azure-openai": {
      if (!cred?.apiKey) {
        throw new Error("请先保存 Azure OpenAI API 密钥，再拉取部署列表。");
      }
      if (!cred.baseUrl) {
        throw new Error("Azure OpenAI 需要配置 Base URL 后才能拉取部署列表。");
      }
      return fetchAzureDeployments(cred.apiKey, cred.baseUrl);
    }
    case "openrouter":
      return fetchOpenRouterModels(cred?.apiKey);
    default:
      throw new Error(`Unsupported provider: ${providerId}`);
  }
}

export async function fetchProviderModels(
  providerId: LLMProviderId,
  options?: { skipCache?: boolean }
): Promise<ProviderModelsResult> {
  const cachedEntry = modelCache.get(providerId);

  if (!options?.skipCache && cachedEntry && Date.now() - cachedEntry.fetchedAt < CACHE_TTL_MS) {
    return { models: cachedEntry.models, cached: true, stale: false };
  }

  const def = getProviderDefinition(providerId);
  const cred = getProviderCredential(providerId);

  try {
    const models = await loadModelsFromProvider(providerId, cred);
    if (models.length === 0) {
      throw new Error(`${def.label} 未返回可用模型，请检查 API 密钥与权限。`);
    }
    modelCache.set(providerId, { fetchedAt: Date.now(), models });
    return { models, cached: false, stale: false };
  } catch (err) {
    if (cachedEntry && cachedEntry.models.length > 0) {
      return { models: cachedEntry.models, cached: true, stale: true };
    }
    throw err;
  }
}

export function isProviderModelsFetchable(providerId: LLMProviderId): boolean {
  if (providerId === "openrouter") return true;
  return isProviderConfigured(providerId);
}
