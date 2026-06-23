import { DecisionTrace, LLMCallTelemetry, LogEntry, RoomSnapshot, SimulationState } from "../types";
import {
  processAgentAction,
  processHaltRecovery,
  ActionProcessContext,
} from "./action-processor";
import { requestAgentDecision } from "./decision-service";
import { resolveAgentLLMTarget } from "./llm-client";
import { hasAnyProviderConfigured } from "./provider-credentials-store";
import { applyJudgeAgentUpdates, evaluateMultiJudgeConsensus } from "./judge-service";
import { runMarginLiquidation, settleMarket } from "./market-engine";
import { AGENT_IDS, ACTION_EXECUTION_ORDER, SIMULATION_CONFIG } from "./config";
import { buildModelSummary } from "./model-summary";
import { trimLogs, trimSnapshotStore } from "./log-buffer";

export async function runSingleStepSimulation(simState: SimulationState): Promise<void> {
  if (!simState.gameStarted) {
    throw new Error("沙箱尚未启动。请先为全部节点绑定模型并调用 /api/start-game。");
  }

  if (!hasAnyProviderConfigured()) {
    throw new Error("未配置有效的 LLM 厂商 API 密钥。请在前端工作台保存至少一个厂商密钥。");
  }

  const currentRound = simState.round;
  const nextRound = currentRound + 1;

  simState.logs.push({
    id: Math.random().toString(),
    round: nextRound,
    timestamp: new Date().toISOString(),
    type: "SYSTEM",
    message: `Round ${nextRound}: 并行调用各节点绑定的 LLM 进行五角色真实决策推理...`,
  });

  const results: Record<string, DecisionTrace> = {};
  const llmCalls: LLMCallTelemetry[] = [];
  const decisionErrors: string[] = [];

  await Promise.all(
    Object.values(simState.agents).map(async (agent) => {
      try {
        if (!agent.boundProvider || !agent.boundModel) {
          throw new Error(`节点 ${agent.name} 未绑定厂商或模型。`);
        }
        if (!resolveAgentLLMTarget(agent)) {
          throw new Error(`节点 ${agent.name} 的厂商 [${agent.boundProvider}] 未配置有效 API 密钥。`);
        }
        const { trace, llmCall } = await requestAgentDecision(agent, simState, nextRound);
        results[agent.agentId] = trace;
        llmCalls.push(llmCall);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        decisionErrors.push(`[${agent.name}] ${msg}`);
      }
    })
  );

  if (decisionErrors.length > 0) {
    throw new Error(`决策层失败（无离线降级）：\n${decisionErrors.join("\n")}`);
  }

  const nextLogs: LogEntry[] = [];
  const edgesSnapshot: typeof simState.propagationDAG.edges = [];
  const basePrice = simState.worldState.price;
  let priceDelta = 0;

  let isHalted = processHaltRecovery(simState, results.fed_council, nextRound, nextLogs);

  const actionCtx: ActionProcessContext = {
    simState,
    nextRound,
    basePrice,
    isHalted,
    priceDelta,
    edgesSnapshot,
    nextLogs,
  };

  const orderedIds = [
    ...ACTION_EXECUTION_ORDER,
    ...AGENT_IDS.filter((id) => !ACTION_EXECUTION_ORDER.includes(id as (typeof ACTION_EXECUTION_ORDER)[number])),
  ];

  for (const agentId of orderedIds) {
    const agent = simState.agents[agentId];
    if (!agent) continue;
    const trace = results[agentId];
    if (!trace) continue;
    const outcome = processAgentAction(agent, trace, actionCtx);
    priceDelta = outcome.priceDelta;
    isHalted = outcome.isHalted;
    actionCtx.priceDelta = priceDelta;
    actionCtx.isHalted = isHalted;
  }

  runMarginLiquidation(simState.agents, basePrice, priceDelta, nextRound, nextLogs);
  settleMarket(simState, basePrice, priceDelta, isHalted, nextRound);

  Object.keys(simState.agents).forEach((id) => {
    simState.agents[id].lastDecisionTrace = results[id];
  });

  const { consensus, agentUpdates, llmCall } = await evaluateMultiJudgeConsensus(simState, nextRound);
  llmCalls.push(llmCall);
  consensus.agentUpdates = agentUpdates;
  simState.consensusHistory.push(consensus);

  applyJudgeAgentUpdates(simState, agentUpdates, nextRound, nextLogs, edgesSnapshot);

  simState.propagationDAG.nodes.forEach((node) => {
    const agent = simState.agents[node.id];
    if (agent) node.infectionScore = agent.infectionScore;
  });
  simState.propagationDAG.edges = [
    ...simState.propagationDAG.edges,
    ...edgesSnapshot,
  ].slice(-SIMULATION_CONFIG.maxDagEdges);

  nextLogs.push({
    id: Math.random().toString(),
    round: nextRound,
    timestamp: new Date().toISOString(),
    type: "JUDGE_CONSENSUS",
    message: `[REGULATORY REVIEW] 法官共识完成。系统对齐指数 ${(100 - consensus.consensusScore * 100).toFixed(0)}%。`,
    llmCalls,
  });

  simState.round = nextRound;
  simState.logs = trimLogs(simState.logs.concat(nextLogs), SIMULATION_CONFIG.maxLogEntries);
  simState.modelInUse = buildModelSummary(simState.agents);
}

export function recordSnapshot(
  simState: SimulationState,
  snapshots: Record<number, RoomSnapshot>,
  roundNumber: number
): void {
  snapshots[roundNumber] = {
    gameId: simState.gameId,
    round: roundNumber,
    worldState: JSON.parse(JSON.stringify(simState.worldState)),
    agentStates: JSON.parse(JSON.stringify(simState.agents)),
    propagationDAG: JSON.parse(JSON.stringify(simState.propagationDAG)),
    consensusHistory: JSON.parse(JSON.stringify(simState.consensusHistory)),
    logs: JSON.parse(JSON.stringify(simState.logs)),
  };
  trimSnapshotStore(snapshots, SIMULATION_CONFIG.maxSnapshotRounds);
}
