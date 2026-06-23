import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { LLMProviderId, ProviderModelPreset, SimulationState } from "../types";
import { ALL_PROVIDER_IDS, PROVIDER_DEFINITIONS } from "../simulation/providers/registry";
import {
  ApiError,
  bindAgentModel as apiBind,
  clearProviderCredential as apiClearProvider,
  fetchProviderModels as apiFetchModels,
  fetchProviderStatus,
  saveProviderCredential,
} from "../api/client";

interface UseProviderConfigOptions {
  simState: SimulationState | null;
  setSimState: Dispatch<SetStateAction<SimulationState | null>>;
  setLoading: (v: boolean) => void;
  lang: "en" | "zh";
  showToast: (text: string, variant?: "error" | "info" | "success") => void;
}

export function useProviderConfig({
  simState,
  setSimState,
  setLoading,
  lang,
  showToast,
}: UseProviderConfigOptions) {
  const [providerInputs, setProviderInputs] = useState<
    Record<string, { apiKey: string; baseUrl: string; deploymentName: string }>
  >({});
  const [expandedProviders, setExpandedProviders] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    ALL_PROVIDER_IDS.forEach((id) => {
      initial[id] = true;
    });
    return initial;
  });
  const [defaultBindProvider, setDefaultBindProvider] = useState<LLMProviderId>("google");
  const [savingProvider, setSavingProvider] = useState<LLMProviderId | null>(null);
  const [apiServerOutdated, setApiServerOutdated] = useState(false);
  const [providerModels, setProviderModels] = useState<Partial<Record<LLMProviderId, ProviderModelPreset[]>>>({});
  const [loadingProviderModels, setLoadingProviderModels] = useState<
    Partial<Record<LLMProviderId, boolean>>
  >({});
  const [modelFetchErrors, setModelFetchErrors] = useState<Partial<Record<LLMProviderId, string>>>({});
  const [customModelInputs, setCustomModelInputs] = useState<
    Record<string, { customModelName: string }>
  >({});
  const [nodeApiKeyInputs, setNodeApiKeyInputs] = useState<Record<string, string>>({});

  const providerDefinitions = PROVIDER_DEFINITIONS;
  const providerIds = ALL_PROVIDER_IDS;

  const loadProviderModels = useCallback(
    async (providerId: LLMProviderId, force = false) => {
      if (!force && providerModels[providerId]?.length) return providerModels[providerId]!;
      setLoadingProviderModels((prev) => ({ ...prev, [providerId]: true }));
      setModelFetchErrors((prev) => ({ ...prev, [providerId]: "" }));
      try {
        const data = await apiFetchModels(providerId, force);
        const models = data.models || [];
        setProviderModels((prev) => ({ ...prev, [providerId]: models }));
        return models;
      } catch (err: unknown) {
        const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : String(err);
        setModelFetchErrors((prev) => ({ ...prev, [providerId]: msg }));
        return [];
      } finally {
        setLoadingProviderModels((prev) => ({ ...prev, [providerId]: false }));
      }
    },
    [providerModels]
  );

  const getModelsForProvider = useCallback(
    (providerId: LLMProviderId | "", currentModelId?: string): ProviderModelPreset[] => {
      if (!providerId) return [];
      const models = providerModels[providerId] || [];
      if (
        currentModelId &&
        currentModelId !== "custom" &&
        !models.some((m) => m.id === currentModelId)
      ) {
        return [{ id: currentModelId, label: currentModelId }, ...models];
      }
      return models;
    },
    [providerModels]
  );

  const fetchProviders = useCallback(async () => {
    try {
      const data = await fetchProviderStatus();
      setApiServerOutdated(false);
      if (data.status) {
        setSimState((prev) => {
          if (!prev) return prev;
          const configured = Object.values(data.status).some((s) => s.configured);
          return { ...prev, providerStatus: data.status, providersConfigured: configured };
        });
      }
    } catch (err) {
      console.error("Failed to load provider status:", err);
      setApiServerOutdated(true);
    }
  }, [setSimState]);

  const saveProvider = useCallback(
    async (providerId: LLMProviderId) => {
      const input = providerInputs[providerId];
      if (!input?.apiKey.trim()) return;
      if (apiServerOutdated) {
        showToast(
          lang === "zh"
            ? "API 服务版本过旧，请重启：先结束占用 3000 端口的进程，再运行 npm run dev"
            : "API server is outdated. Stop the process on port 3000 and run npm run dev again."
        );
        return;
      }
      setSavingProvider(providerId);
      try {
        const data = await saveProviderCredential({
          providerId,
          apiKey: input.apiKey.trim(),
          baseUrl: input.baseUrl.trim() || undefined,
          deploymentName: input.deploymentName.trim() || undefined,
        });
        if (data.success) {
          setSimState(data.state);
          setProviderInputs((prev) => ({
            ...prev,
            [providerId]: {
              apiKey: "",
              baseUrl: prev[providerId]?.baseUrl || "",
              deploymentName: prev[providerId]?.deploymentName || "",
            },
          }));
          await loadProviderModels(providerId, true);
        }
      } catch (err: unknown) {
        const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : String(err);
        showToast(msg);
      } finally {
        setSavingProvider(null);
      }
    },
    [apiServerOutdated, lang, loadProviderModels, providerInputs, setSimState, showToast]
  );

  const clearProvider = useCallback(
    async (providerId: LLMProviderId) => {
      const label = providerDefinitions[providerId]?.label || providerId;
      if (
        !window.confirm(
          lang === "zh" ? `确定清除 ${label} 的 API 密钥？` : `Clear ${label} API key?`
        )
      ) {
        return;
      }
      try {
        const data = await apiClearProvider(providerId);
        if (data.success) {
          setSimState(data.state);
          setProviderModels((prev) => {
            const next = { ...prev };
            delete next[providerId];
            return next;
          });
        }
      } catch (err) {
        console.error(err);
      }
    },
    [lang, providerDefinitions, setSimState]
  );

  const applyModelsToAll = useCallback(async () => {
    if (!simState?.providersConfigured) {
      showToast(
        lang === "zh" ? "请先保存至少一个厂商 API 密钥。" : "Please save at least one provider API key first."
      );
      return;
    }
    setLoading(true);
    try {
      const models = await loadProviderModels(defaultBindProvider, true);
      const defaultModel = models[0]?.id;
      if (!defaultModel) {
        showToast(
          lang === "zh"
            ? "无法从官方 API 拉取该厂商模型列表，请先保存密钥并确认 Base URL 配置正确。"
            : "Could not fetch model list from provider API. Save credentials and retry."
        );
        return;
      }
      const agentsList = Object.keys(simState.agents);
      let lastState: SimulationState | null = null;
      for (const agentId of agentsList) {
        const data = await apiBind({
          agentId,
          providerId: defaultBindProvider,
          modelId: defaultModel,
          customModelName: "",
        });
        if (data.success) lastState = data.state;
      }
      if (lastState) setSimState(lastState);
    } catch (err) {
      console.error("Failed to apply models:", err);
    } finally {
      setLoading(false);
    }
  }, [defaultBindProvider, lang, loadProviderModels, setLoading, setSimState, showToast, simState]);

  const bindAgentModel = useCallback(
    async (
      agentId: string,
      providerId: LLMProviderId,
      modelId: string,
      customModelName?: string,
      boundApiKey?: string
    ) => {
      if (!modelId) {
        showToast(lang === "zh" ? "请先选择模型。" : "Please select a model first.");
        return;
      }
      try {
        const data = await apiBind({
          agentId,
          providerId,
          modelId,
          customModelName,
          boundApiKey: boundApiKey?.trim() || undefined,
        });
        if (data.success) setSimState(data.state);
      } catch (err: unknown) {
        const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : String(err);
        showToast(msg);
      }
    },
    [lang, setSimState, showToast]
  );

  useEffect(() => {
    void fetchProviders();
    void loadProviderModels("openrouter");
  }, [fetchProviders, loadProviderModels]);

  useEffect(() => {
    if (!simState?.providerStatus) return;
    ALL_PROVIDER_IDS.forEach((pid) => {
      if (simState.providerStatus[pid]?.configured) {
        void loadProviderModels(pid);
      }
    });
  }, [simState?.providerStatus, loadProviderModels]);

  return {
    providerDefinitions,
    providerIds,
    providerInputs,
    setProviderInputs,
    expandedProviders,
    setExpandedProviders,
    defaultBindProvider,
    setDefaultBindProvider,
    savingProvider,
    apiServerOutdated,
    providerModels,
    loadingProviderModels,
    modelFetchErrors,
    customModelInputs,
    setCustomModelInputs,
    nodeApiKeyInputs,
    setNodeApiKeyInputs,
    loadProviderModels,
    getModelsForProvider,
    fetchProviders,
    saveProvider,
    clearProvider,
    applyModelsToAll,
    bindAgentModel,
  };
}
