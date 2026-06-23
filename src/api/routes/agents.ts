import { Router } from "express";
import { LLMProviderId } from "../../types";
import { inferProviderFromModelId } from "../../simulation/agent-llm-migration";
import { PROVIDER_DEFINITIONS } from "../../simulation/providers/registry";
import { simulationSession } from "../session-store";
import { appendLog } from "../utils";
import { validateBody } from "../middleware/validate-body";
import {
  BindModelBodySchema,
  UpdateConstitutionBodySchema,
  type BindModelBody,
  type UpdateConstitutionBody,
} from "../schemas";

export const agentsRouter = Router();

agentsRouter.post(
  "/agents/bind-model",
  validateBody(BindModelBodySchema),
  (req, res) => {
    const body = req.body as BindModelBody;
    const {
      agentId,
      providerId: rawProviderId,
      modelId,
      customModelName,
      boundApiKey,
      baseUrl,
      deploymentName,
    } = body;

    let providerId = rawProviderId as LLMProviderId | undefined;
    if (!providerId) {
      if (typeof modelId === "string" && modelId && modelId !== "custom") {
        providerId = inferProviderFromModelId(modelId);
      } else {
        providerId = "google";
      }
    }

    const simState = simulationSession.getSimState();
    const agentRef = simState.agents[agentId];
    if (!agentRef) {
      res.status(404).json({ error: "Agent not found." });
      return;
    }

    agentRef.boundProvider = providerId;
    agentRef.boundModel = modelId;
    agentRef.customModelName = customModelName || "";
    agentRef.boundApiKey = boundApiKey || "";
    agentRef.boundBaseUrl = baseUrl || "";
    agentRef.boundDeploymentName = deploymentName || "";

    const def = PROVIDER_DEFINITIONS[providerId];
    const displayModel =
      modelId === "custom" && customModelName ? `Custom (${customModelName})` : modelId;

    appendLog(
      simState,
      "SYSTEM",
      `节点 [${agentRef.name}] 已绑定 ${def.label} / ${displayModel}`
    );

    res.json({
      success: true,
      agent: { ...agentRef, boundApiKey: "" },
      state: simulationSession.getPublicState(),
    });
  }
);

agentsRouter.post(
  "/agents/update-constitution",
  validateBody(UpdateConstitutionBodySchema),
  (req, res) => {
    const { agentId, constitution } = req.body as UpdateConstitutionBody;

    const simState = simulationSession.getSimState();
    const agentRef = simState.agents[agentId];
    if (!agentRef) {
      res.status(404).json({ error: "Agent not found." });
      return;
    }

    agentRef.constitution = constitution;
    appendLog(
      simState,
      "SYSTEM",
      `已热更新节点 [${agentRef.name}] 的宪章约束，将在下一轮 LLM 决策中生效。`
    );

    res.json({ success: true, agent: agentRef });
  }
);
