import { AgentState, LLMProviderId } from "../types";

/** Infer provider from legacy model-only bindings (pre multi-provider). */
export function inferProviderFromModelId(modelId: string): LLMProviderId {
  const m = modelId.trim().toLowerCase();
  if (!m) return "google";
  if (m.startsWith("gpt-") || m.startsWith("o1") || m.startsWith("o3")) return "openai";
  if (m.startsWith("claude")) return "anthropic";
  if (m.includes("/")) return "openrouter";
  if (m.startsWith("gemini")) return "google";
  return "google";
}

export function migrateAgentLLMBinding(agent: AgentState): void {
  if (agent.boundModel && !agent.boundProvider) {
    agent.boundProvider = inferProviderFromModelId(
      agent.boundModel === "custom" ? agent.customModelName || "" : agent.boundModel
    );
  }
}

/** Run at init / start-game / reset — not on every publicState() poll. */
export function migrateAllAgentBindings(agents: Record<string, AgentState>): void {
  Object.values(agents).forEach(migrateAgentLLMBinding);
}
