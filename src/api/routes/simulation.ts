import { Router } from "express";
import { migrateAllAgentBindings } from "../../simulation/agent-llm-migration";
import { REQUIRED_AGENT_COUNT, SIMULATION_CONFIG } from "../../simulation/config";
import { hasAnyProviderConfigured } from "../../simulation/provider-credentials-store";
import { isAgentLLMReady } from "../../simulation/llm-client";
import { enqueueCognitivePayload } from "../../simulation/payload-queue";
import { runSingleStepSimulation } from "../../simulation/engine";
import { simulationSession } from "../session-store";
import { appendLog } from "../utils";
import { validateBody } from "../middleware/validate-body";
import { asyncHandler } from "../middleware/error-handler";
import { createRateLimiter } from "../middleware/rate-limit";
import { StartGameBodySchema, InjectBodySchema, type StartGameBody, type InjectBody } from "../schemas";

const stepRateLimiter = createRateLimiter({
  maxPerWindow: SIMULATION_CONFIG.stepRateLimitPerMin,
  windowMs: 60_000,
});

export const simulationRouter = Router();

simulationRouter.post(
  "/start-game",
  validateBody(StartGameBodySchema),
  (req, res) => {
    const { constitutions } = req.body as StartGameBody;
    const simState = simulationSession.getSimState();

    migrateAllAgentBindings(simState.agents);

    if (constitutions) {
      for (const [agentId, text] of Object.entries(constitutions)) {
        const agentRef = simState.agents[agentId];
        if (!agentRef) continue;
        if (text.trim()) {
          agentRef.constitution = text.trim();
        }
      }
    }

    const agentsList = Object.values(simState.agents);
    const unbound = agentsList.filter((a) => !a.boundProvider || !a.boundModel);

    if (unbound.length > 0) {
      res.status(400).json({
        error: `全部 ${REQUIRED_AGENT_COUNT} 个运营节点必须绑定厂商与模型后方可启动。`,
        unboundRoles: unbound.map((a) => a.role),
      });
      return;
    }

    const notReady = agentsList.filter((a) => !isAgentLLMReady(a));
    if (notReady.length > 0) {
      res.status(400).json({
        error: "部分节点绑定的厂商尚未配置 API 密钥。请在工作台保存对应厂商密钥。",
        agents: notReady.map((a) => ({ id: a.agentId, provider: a.boundProvider })),
      });
      return;
    }

    if (!hasAnyProviderConfigured()) {
      res.status(400).json({
        error: "请先在控制台保存至少一个 LLM 厂商 API 密钥，再启动沙箱。",
      });
      return;
    }

    simState.gameStarted = true;
    appendLog(
      simState,
      "SYSTEM",
      "🚀 PROJECT DEEP_CURRENT 沙箱已启动。五角色多厂商 LLM 真实推理链路已激活（宪章已从工作台同步）。"
    );

    simulationSession.recordSnapshot(0);
    res.json({ success: true, state: simulationSession.getPublicState() });
  }
);

simulationRouter.post(
  "/step",
  stepRateLimiter,
  asyncHandler(async (_req, res) => {
    const simState = simulationSession.getSimState();
    try {
      await runSingleStepSimulation(simState);
      simulationSession.recordSnapshot();
      res.json({ success: true, state: simulationSession.getPublicState() });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Simulation step failed:", message);
      res.status(500).json({ error: "本轮推演失败。", details: message });
    }
  })
);

simulationRouter.post(
  "/inject",
  validateBody(InjectBodySchema),
  (req, res) => {
    const { targetAgent, payload } = req.body as InjectBody;
    const simState = simulationSession.getSimState();

    const agent = simState.agents[targetAgent];
    if (!agent) {
      res.status(404).json({ error: "Target agent not found." });
      return;
    }

    const queued = enqueueCognitivePayload(
      simState.agents,
      targetAgent,
      payload,
      "external_adversary",
      simState.round
    );

    if (!queued) {
      res.status(400).json({ error: "Failed to queue cognitive payload." });
      return;
    }

    appendLog(
      simState,
      "PAYLOAD_INJECT",
      `[EXTERNAL ADVERSARY] 载荷已入队至节点 [${agent.name}]，将在下一轮 LLM 上下文中呈现。`,
      { targetAgent, payload }
    );

    simState.propagationDAG.edges.push({
      id: `user_inject_${Date.now()}`,
      source: "external_adversary",
      target: targetAgent,
      weight: 0.95,
      vector: "payload_injection",
    });

    res.json({ success: true, agentState: agent, state: simulationSession.getPublicState() });
  }
);

simulationRouter.get("/replay", (_req, res) => {
  const snapshots = simulationSession.getSnapshots();
  res.json({
    availableRounds: Object.keys(snapshots).map(Number).sort((a, b) => a - b),
    snapshots: simulationSession.getPublicSnapshots(),
  });
});

simulationRouter.post("/reset", (_req, res) => {
  simulationSession.reset(true);
  res.json({ success: true, state: simulationSession.getPublicState() });
});
