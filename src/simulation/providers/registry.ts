import { LLMProviderId, ProviderDefinition } from "../../types";

/** Provider metadata only — model lists are fetched live from official APIs. */
export const PROVIDER_DEFINITIONS: Record<LLMProviderId, ProviderDefinition> = {
  google: {
    id: "google",
    label: "Google AI (Gemini)",
    description: "Google AI Studio / Gemini API — 模型列表从官方 API 实时同步",
    requiresApiKey: true,
    supportsCustomBaseUrl: false,
    supportsDeploymentName: false,
    keyPlaceholder: "AIzaSy...",
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    description: "GPT models via OpenAI API — 模型列表从官方 API 实时同步",
    requiresApiKey: true,
    supportsCustomBaseUrl: true,
    defaultBaseUrl: "https://api.openai.com/v1",
    supportsDeploymentName: false,
    keyPlaceholder: "sk-...",
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic",
    description: "Claude models via Anthropic API — 模型列表从官方 API 实时同步",
    requiresApiKey: true,
    supportsCustomBaseUrl: true,
    defaultBaseUrl: "https://api.anthropic.com",
    supportsDeploymentName: false,
    keyPlaceholder: "sk-ant-...",
  },
  "azure-openai": {
    id: "azure-openai",
    label: "Azure OpenAI",
    description: "Azure 托管部署 — 从 Azure 拉取当前账号下的 deployment 列表",
    requiresApiKey: true,
    supportsCustomBaseUrl: true,
    defaultBaseUrl: "https://YOUR_RESOURCE.openai.azure.com",
    supportsDeploymentName: true,
    keyPlaceholder: "Azure API key",
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    description: "多厂商聚合 — 模型列表从 OpenRouter 官方 API 实时同步",
    requiresApiKey: true,
    supportsCustomBaseUrl: true,
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    supportsDeploymentName: false,
    keyPlaceholder: "sk-or-...",
  },
};

export const ALL_PROVIDER_IDS = Object.keys(PROVIDER_DEFINITIONS) as LLMProviderId[];

export function getProviderDefinition(id: LLMProviderId): ProviderDefinition {
  return PROVIDER_DEFINITIONS[id];
}
