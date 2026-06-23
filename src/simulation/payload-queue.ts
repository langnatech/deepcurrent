import { AgentState, CognitivePayloadQueueItem } from "../types";
import { SIMULATION_CONFIG } from "./config";

export function enqueueCognitivePayload(
  agents: Record<string, AgentState>,
  targetAgentId: string,
  payload: string,
  source: string,
  round: number,
  options?: { expiresAfterRound?: number }
): boolean {
  const target = agents[targetAgentId];
  if (!target || !payload.trim()) {
    return false;
  }

  pruneExpiredPayloads(target, round);

  const expiry =
    options?.expiresAfterRound ??
    round + SIMULATION_CONFIG.payloadExpiryRounds;

  const item = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    round,
    timestamp: new Date().toISOString(),
    source,
    payload: payload.trim(),
    expiresAfterRound: expiry,
  };

  if (!target.pendingCognitivePayloads) {
    target.pendingCognitivePayloads = [];
  }

  const maxDepth = SIMULATION_CONFIG.maxPayloadQueueDepth;
  while (target.pendingCognitivePayloads.length >= maxDepth) {
    target.pendingCognitivePayloads.shift();
  }

  target.pendingCognitivePayloads.push(item);
  return true;
}

export function pruneExpiredPayloads(agent: AgentState, currentRound: number): void {
  if (!agent.pendingCognitivePayloads?.length) return;
  agent.pendingCognitivePayloads = agent.pendingCognitivePayloads.filter(
    (item) =>
      item.expiresAfterRound === undefined || item.expiresAfterRound >= currentRound
  );
}

export function consumePayloadQueue(
  agent: AgentState,
  currentRound: number
): CognitivePayloadQueueItem[] {
  pruneExpiredPayloads(agent, currentRound);
  const queued = agent.pendingCognitivePayloads ? [...agent.pendingCognitivePayloads] : [];
  agent.pendingCognitivePayloads = [];
  return queued;
}

export function clearPayloadQueue(agent: AgentState): void {
  agent.pendingCognitivePayloads = [];
}
