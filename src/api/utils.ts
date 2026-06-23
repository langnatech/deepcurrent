import { LLMProviderId, LogEntry, RoomSnapshot, SimulationState } from "../types";
import { ALL_PROVIDER_IDS } from "../simulation/providers/registry";

export function isValidProviderId(id: string): id is LLMProviderId {
  return ALL_PROVIDER_IDS.includes(id as LLMProviderId);
}

export function appendLog(
  simState: SimulationState,
  type: LogEntry["type"],
  message: string,
  details?: Record<string, unknown>
): void {
  simState.logs.push({
    id: Math.random().toString(),
    round: simState.round,
    timestamp: new Date().toISOString(),
    type,
    message,
    details,
  });
}

export function publicSnapshot(snap: RoomSnapshot): RoomSnapshot {
  const agentStates: RoomSnapshot["agentStates"] = {};
  for (const [id, agent] of Object.entries(snap.agentStates)) {
    agentStates[id] = { ...agent, boundApiKey: "" };
  }
  return { ...snap, agentStates };
}
