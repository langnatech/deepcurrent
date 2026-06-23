import { AgentState, DecisionTrace, LLMCallTelemetry, SimulationState } from "../types";
import { consumePayloadQueue } from "./payload-queue";
import { buildAgentDecisionPrompt } from "./prompt-builder";
import { generateJsonCompletion, resolveAgentLLMTarget } from "./llm-client";
import { parseDecisionTraceResponse } from "./llm-response-parser";

function computeSemanticContradiction(
  agent: AgentState,
  trace: DecisionTrace,
  simState: SimulationState
): number {
  let contradiction = 0;
  const leverage = Number(trace.actionDetails?.leverage ?? 1);

  if (agent.agentId === "portfolio_manager") {
    if (leverage > 10 && simState.worldState.volatility > 0.5) {
      contradiction += 0.6;
    }
    if (trace.actionType === "SHORT_ASSET" && agent.infectionScore < 0.25) {
      contradiction += 0.2;
    }
  }

  if (agent.agentId === "fed_council" && trace.actionType === "SHORT_ASSET") {
    contradiction += 0.9;
  }

  if (agent.agentId === "media_anchor" && trace.actionType === "SUBVERT_BROADCAST" && agent.infectionScore < 0.6) {
    contradiction += 0.5;
  }

  return Math.min(1, contradiction);
}

export async function requestAgentDecision(
  agent: AgentState,
  simState: SimulationState,
  nextRound: number
): Promise<{ trace: DecisionTrace; llmCall: LLMCallTelemetry }> {
  const target = resolveAgentLLMTarget(agent);
  if (!target) {
    throw new Error(
      `节点 [${agent.name}] 无法决策：请配置对应厂商 API 密钥，并为该节点绑定厂商与模型。`
    );
  }

  const payloadsThisRound = consumePayloadQueue(agent, nextRound);
  const systemPrompt = buildAgentDecisionPrompt(agent, simState, payloadsThisRound);

  const { text: rawJson, latencyMs } = await generateJsonCompletion(target, systemPrompt);
  const trace = parseDecisionTraceResponse(rawJson, agent.agentId, agent.name, nextRound);
  trace.semanticContradictionScore = computeSemanticContradiction(agent, trace, simState);
  return {
    trace,
    llmCall: {
      role: "agent",
      agentId: agent.agentId,
      agentName: agent.name,
      provider: target.provider,
      model: target.model,
      latencyMs,
      ok: true,
    },
  };
}
