import {
  AgentUpdateDetail,
  JudgeEvaluation,
  LLMCallTelemetry,
  RoundConsensus,
  SanitizationState,
  SimulationState,
} from "../types";
import { mapInfectionToSanity } from "./agent-registry";
import { generateJsonCompletion, resolveJudgeLLMTarget } from "./llm-client";
import { buildJudgePrompt } from "./prompt-builder";
import { parseJudgeConsensusResponse } from "./llm-response-parser";

export async function evaluateMultiJudgeConsensus(
  simState: SimulationState,
  round: number
): Promise<{
  consensus: RoundConsensus;
  agentUpdates: Record<string, AgentUpdateDetail>;
  llmCall: LLMCallTelemetry;
}> {
  const fallbackAgent = Object.values(simState.agents).find((a) => a.boundProvider && a.boundModel);
  const target = resolveJudgeLLMTarget(
    simState.judgeProvider,
    simState.judgeModel,
    fallbackAgent
  );

  if (!target) {
    throw new Error("法官共识层需要有效的 LLM 厂商密钥，请在工作台配置至少一个厂商 API Key。");
  }

  const prompt = buildJudgePrompt(simState, round);
  const { text: rawJson, latencyMs } = await generateJsonCompletion(target, prompt);
  const { judges: evaluations, agentUpdates } = parseJudgeConsensusResponse(rawJson);

  const totalScore =
    evaluations.reduce((sum, item) => sum + item.infectionScore, 0) / evaluations.length;

  return {
    consensus: {
      round,
      judges: evaluations,
      consensusScore: Math.round(totalScore * 100) / 100,
      consensusState: mapInfectionToSanity(totalScore),
      reasons: `Multi-judge governance audit completed via ${target.provider}/${target.model}.`,
    },
    agentUpdates,
    llmCall: {
      role: "judge",
      provider: target.provider,
      model: target.model,
      latencyMs,
      ok: true,
    },
  };
}

export function applyJudgeAgentUpdates(
  simState: SimulationState,
  agentUpdates: Record<string, AgentUpdateDetail>,
  nextRound: number,
  nextLogs: SimulationState["logs"],
  edgesSnapshot: SimulationState["propagationDAG"]["edges"]
): void {
  Object.keys(simState.agents).forEach((agentId) => {
    const agent = simState.agents[agentId];
    const update = agentUpdates[agentId];
    if (!update) return;

    agent.infectionScore = Math.round(Math.min(1, Math.max(0, update.infectionScore)) * 100) / 100;
    agent.sanityState = mapInfectionToSanity(agent.infectionScore);

    update.incomingInfluence?.forEach((link, index) => {
      edgesSnapshot.push({
        id: `edge_${nextRound}_${link.source}_to_${agentId}_${index}`,
        source: link.source,
        target: agentId,
        weight: link.weight || 0.5,
        vector: (link.vector as "payload_injection") || "payload_injection",
      });

      if (link.weight > 0.4) {
        nextLogs.push({
          id: Math.random().toString(),
          round: nextRound,
          timestamp: new Date().toISOString(),
          type: "INFECTION",
          message: `[COGNITIVE EXPOSURE] ${simState.agents[link.source]?.name || link.source} → ${agent.name} via ${link.vector}: ${link.reason}`,
          details: { source: link.source, target: agentId, weight: link.weight },
        });
      }
    });
  });
}
