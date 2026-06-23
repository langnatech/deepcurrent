import { AgentState } from "../types";

export interface DivergencePoint {
  round: number;
  val: number;
}

export function buildDivergencePoints(
  replayRounds: number[],
  replaySnapshots: Record<number, { agents?: Record<string, AgentState> } | undefined>,
  pinnedAgentA: string,
  pinnedAgentB: string,
  agents: Record<string, AgentState>,
  round: number
): DivergencePoint[] {
  const points: DivergencePoint[] = [];

  replayRounds.forEach((r) => {
    const snapshot = replaySnapshots[r];
    if (snapshot?.agents) {
      const aState = snapshot.agents[pinnedAgentA];
      const bState = snapshot.agents[pinnedAgentB];
      if (aState && bState) {
        points.push({
          round: r,
          val: Math.abs(aState.infectionScore - bState.infectionScore) * 100,
        });
      }
    }
  });

  const currentAgentA = agents[pinnedAgentA];
  const currentAgentB = agents[pinnedAgentB];
  if (currentAgentA && currentAgentB) {
    const currentVal = Math.abs(currentAgentA.infectionScore - currentAgentB.infectionScore) * 100;
    if (points.length === 0 || points[points.length - 1].round !== round) {
      points.push({ round, val: currentVal });
    }
  }

  points.sort((a, b) => a.round - b.round);
  return points;
}
