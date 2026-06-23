import { AgentState } from "../types";

function displayModelId(agent: AgentState): string {
  if (!agent.boundModel) return "";
  if (agent.boundModel === "custom") return agent.customModelName?.trim() || "custom";
  return agent.boundModel;
}

/** Summarize heterogeneous LLM bindings for telemetry (`modelInUse`). */
export function buildModelSummary(agents: Record<string, AgentState>): string {
  const groups = new Map<string, number>();

  for (const agent of Object.values(agents)) {
    if (!agent.boundProvider || !agent.boundModel) continue;
    const model = displayModelId(agent);
    if (!model) continue;
    const key = `${agent.boundProvider}/${model}`;
    groups.set(key, (groups.get(key) || 0) + 1);
  }

  if (groups.size === 0) return "awaiting-user-api-key";

  const parts = [...groups.entries()].map(([key, count]) =>
    count > 1 ? `${key}×${count}` : key
  );
  return parts.join(", ");
}
