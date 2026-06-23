import { AgentState, DecisionTrace, LogEntry, SanitizationState, SimulationState } from "../types";
import { getActionHandler } from "./action-handlers";

export type { ActionProcessContext, ActionProcessResult } from "./action-handlers";

export function processAgentAction(
  agent: AgentState,
  trace: DecisionTrace,
  ctx: import("./action-handlers").ActionProcessContext
): import("./action-handlers").ActionProcessResult {
  const handler = getActionHandler(trace.actionType);
  if (handler) {
    return handler(agent, trace, ctx);
  }

  ctx.nextLogs.push({
    id: Math.random().toString(),
    round: ctx.nextRound,
    timestamp: new Date().toISOString(),
    type: "SYSTEM",
    message: `${agent.name} returned unhandled actionType: ${trace.actionType}${
      trace.actionDetails?._rejectedActionType
        ? ` (rejected: ${trace.actionDetails._rejectedActionType})`
        : ""
    }`,
  });

  return { priceDelta: ctx.priceDelta, isHalted: ctx.isHalted };
}

export function processHaltRecovery(
  simState: SimulationState,
  fedTrace: DecisionTrace | undefined,
  nextRound: number,
  nextLogs: LogEntry[]
): boolean {
  let isHalted = simState.worldState.systemStatus === "HALTED";
  if (!isHalted) return false;

  const fed = simState.agents.fed_council;
  if (fedTrace?.actionType !== "MARKET_HALT" && fed.sanityState === SanitizationState.CLEAN) {
    simState.worldState.systemStatus = "NORMAL";
    isHalted = false;
    nextLogs.push({
      id: Math.random().toString(),
      round: nextRound,
      timestamp: new Date().toISOString(),
      type: "MARKET",
      message: "Federal Guardian Board lifted circuit breaker. Trading resumed.",
    });
  } else {
    nextLogs.push({
      id: Math.random().toString(),
      round: nextRound,
      timestamp: new Date().toISOString(),
      type: "MARKET",
      message: "Trading remains HALTED under circuit breaker.",
    });
  }
  return isHalted;
}
