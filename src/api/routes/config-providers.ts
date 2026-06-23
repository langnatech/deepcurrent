import { Router } from "express";
import { LLMProviderId } from "../../types";
import { SIMULATION_CONFIG } from "../../simulation/config";
import {
  setProviderCredential,
  clearProviderCredential,
  isValidKey,
} from "../../simulation/provider-credentials-store";
import { PROVIDER_DEFINITIONS } from "../../simulation/providers/registry";
import { invalidateLLMClientCache } from "../../simulation/llm-client";
import {
  fetchProviderModels,
  invalidateProviderModelCache,
} from "../../simulation/providers/model-catalog";
import { simulationSession } from "../session-store";
import { appendLog, isValidProviderId } from "../utils";
import { validateBody } from "../middleware/validate-body";
import { asyncHandler } from "../middleware/error-handler";
import {
  ApiKeyBodySchema,
  ProviderCredentialBodySchema,
  type ApiKeyBody,
  type ProviderCredentialBody,
} from "../schemas";

export const configProvidersRouter = Router();

configProvidersRouter.get("/config/providers", (_req, res) => {
  res.json({
    definitions: PROVIDER_DEFINITIONS,
    status: simulationSession.getPublicState().providerStatus,
  });
});

configProvidersRouter.post(
  "/config/providers",
  validateBody(ProviderCredentialBodySchema),
  (req, res) => {
    const body = req.body as ProviderCredentialBody;
    const { providerId, apiKey, baseUrl, deploymentName, label } = body;

    if (!isValidKey(apiKey)) {
      res.status(400).json({ error: "API Key 不能为空或占位符。" });
      return;
    }

    setProviderCredential(providerId, { apiKey, baseUrl, deploymentName, label });
    invalidateLLMClientCache();
    invalidateProviderModelCache(providerId);

    const def = PROVIDER_DEFINITIONS[providerId];
    appendLog(
      simulationSession.getSimState(),
      "SYSTEM",
      `用户已保存 ${def.label} API 密钥（仅存服务端内存，不回传浏览器）。`
    );

    res.json({ success: true, state: simulationSession.getPublicState() });
  }
);

configProvidersRouter.delete("/config/providers/:providerId", (req, res) => {
  const providerId = req.params.providerId;
  if (!isValidProviderId(providerId)) {
    res.status(400).json({ error: "无效的 providerId。" });
    return;
  }

  clearProviderCredential(providerId);
  invalidateLLMClientCache();
  invalidateProviderModelCache(providerId);

  const simState = simulationSession.getSimState();
  Object.values(simState.agents).forEach((a) => {
    if (a.boundProvider === providerId) {
      a.boundApiKey = "";
    }
  });

  const def = PROVIDER_DEFINITIONS[providerId];
  appendLog(simState, "SYSTEM", `${def.label} API 密钥已从服务端清除。`);

  res.json({ success: true, state: simulationSession.getPublicState() });
});

configProvidersRouter.get(
  "/config/providers/:providerId/models",
  asyncHandler(async (req, res) => {
    const providerId = req.params.providerId;
    if (!isValidProviderId(providerId)) {
      res.status(400).json({ error: "无效的 providerId。" });
      return;
    }

    if (req.query.refresh === "1") {
      invalidateProviderModelCache(providerId as LLMProviderId);
    }

    try {
      const { models, cached, stale } = await fetchProviderModels(providerId as LLMProviderId, {
        skipCache: req.query.refresh === "1",
      });
      res.json({ success: true, providerId, models, cached, stale: stale ?? false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      res.status(400).json({ error: message });
    }
  })
);

configProvidersRouter.post(
  "/config/api-key",
  validateBody(ApiKeyBodySchema),
  (req, res) => {
    const { apiKey } = req.body as ApiKeyBody;
    if (!isValidKey(apiKey)) {
      res.status(400).json({ error: "API Key 不能为空或占位符。" });
      return;
    }

    setProviderCredential("google", { apiKey });
    invalidateLLMClientCache();
    invalidateProviderModelCache("google");

    const simState = simulationSession.getSimState();
    simState.modelInUse = SIMULATION_CONFIG.defaultGeminiModel;
    appendLog(
      simState,
      "SYSTEM",
      "用户已通过工作台保存 Google AI API Key（密钥仅存储于服务端内存）。"
    );

    res.json({ success: true, state: simulationSession.getPublicState() });
  }
);

configProvidersRouter.delete("/config/api-key", (_req, res) => {
  clearProviderCredential("google");
  invalidateLLMClientCache();

  const simState = simulationSession.getSimState();
  Object.values(simState.agents).forEach((a) => {
    if (a.boundProvider === "google") {
      a.boundApiKey = "";
    }
  });
  simState.modelInUse = "awaiting-user-api-key";

  appendLog(simState, "SYSTEM", "Google AI API Key 已从服务端清除。");

  res.json({ success: true, state: simulationSession.getPublicState() });
});
