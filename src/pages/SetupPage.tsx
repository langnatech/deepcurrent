import {
  Play,
  Brain,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Save,
  Lock,
} from "lucide-react";
import { AgentState, LLMProviderId } from "../types";
import { useWorkspace } from "../context/WorkspaceContext";
import { AgentRoleIcon, resolveAgentProvider } from "../lib/agent-ui";
import { GameRulesGuide } from "../components/setup/GameRulesGuide";

export function SetupPage() {
  const ws = useWorkspace();
  const {
    lang,
    t,
    simState,
    loading,
    startGame,
    updateAgentConstitution,
    apiServerOutdated,
    providerIds,
    providerDefinitions,
    providerInputs,
    setProviderInputs,
    expandedProviders,
    setExpandedProviders,
    defaultBindProvider,
    setDefaultBindProvider,
    savingProvider,
    applyModelsToAll,
    loadProviderModels,
    loadingProviderModels,
    modelFetchErrors,
    getModelsForProvider,
    saveProvider,
    clearProvider,
    bindAgentModel,
    customModelInputs,
    setCustomModelInputs,
    nodeApiKeyInputs,
    setNodeApiKeyInputs,
    showToast,
    activeSimState,
  } = ws;

  if (!activeSimState) return null;

  const { agents } = activeSimState;
  const agentsList = Object.values(agents) as AgentState[];
  const configuredCount = agentsList.filter((a) => a.boundProvider && a.boundModel).length;
  const allBound = configuredCount === agentsList.length;
  const providersOk = simState?.providersConfigured ?? false;

  return (
      <div className="flex-1 max-w-6xl mx-auto w-full px-6 py-10 flex flex-col justify-center animate-fade-in" id="role-configuration-workspace">
        {/* INTRO HERO BOX */}
        <div className="text-center mb-8 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-750 px-3 py-1 rounded-full mb-4">
            <Brain className="h-4 w-4 text-indigo-600 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase">{t.cognitiveSandboxTitle}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-3">
            {t.calibrateRolesTitle}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed font-sans font-medium mb-4">
            {t.calibrateRolesDesc}
          </p>
        </div>

        <GameRulesGuide />

        {apiServerOutdated && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
            {lang === "zh"
              ? "检测到 API 服务版本过旧（缺少多厂商接口）。请先结束占用 3000 端口的旧进程，再执行 npm run dev 重启。"
              : "API server is outdated (missing multi-provider endpoints). Stop the old process on port 3000 and run npm run dev."}
          </div>
        )}

        {/* MULTI-PROVIDER CREDENTIAL CONFIG */}
        <div className="bg-gradient-to-r from-amber-50/70 to-indigo-50/70 border border-indigo-100 rounded-xl p-5 mb-8 text-left shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600 font-bold" />
                <h3 className="font-bold text-slate-800 text-sm">{t.globalKeyConfigTitle}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {t.globalKeyConfigDesc}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                    providersOk
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {providersOk ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {t.providersReadyLabel}
                    </span>
                  ) : (
                    t.providersNotReadyLabel
                  )}
                </span>
                {providersOk && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={defaultBindProvider}
                      onChange={(e) => setDefaultBindProvider(e.target.value as LLMProviderId)}
                      className="px-2 py-1 text-[10px] border border-indigo-200 rounded-lg bg-white font-bold text-indigo-700"
                    >
                      {providerIds.map((pid) => (
                        <option key={pid} value={pid}>
                          {providerDefinitions[pid]?.label || pid}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={applyModelsToAll}
                      disabled={loading}
                      className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 cursor-pointer"
                    >
                      {t.applyModelsToAllBtn}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2 max-w-3xl">
                {providerIds.map((providerId) => {
                  const def = providerDefinitions[providerId];
                  if (!def) return null;
                  const status = simState?.providerStatus?.[providerId];
                  const input = providerInputs[providerId] || {
                    apiKey: "",
                    baseUrl: status?.baseUrl || def.defaultBaseUrl || "",
                    deploymentName: status?.deploymentName || "",
                  };
                  const expanded = expandedProviders[providerId] ?? false;

                  return (
                    <div key={providerId} className="bg-white border border-indigo-100 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProviders((prev) => ({ ...prev, [providerId]: !expanded }))
                        }
                        className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                      >
                        <span className="text-xs font-bold text-slate-800">{def.label}</span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                            status?.configured
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-50 text-slate-500 border-slate-200"
                          }`}
                        >
                          {status?.configured
                            ? `${t.apiKeyConfiguredLabel}${status.apiKeyMask ? ` (${status.apiKeyMask})` : ""}`
                            : t.apiKeyNotConfiguredLabel}
                        </span>
                      </button>
                      {expanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-slate-100 flex flex-col gap-2">
                          <p className="text-[10px] text-slate-500">{def.description}</p>
                          {def.supportsCustomBaseUrl && (
                            <input
                              type="text"
                              placeholder={t.baseUrlLabel}
                              value={input.baseUrl}
                              onChange={(e) =>
                                setProviderInputs((prev) => ({
                                  ...prev,
                                  [providerId]: { ...input, baseUrl: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono"
                            />
                          )}
                          {def.supportsDeploymentName && (
                            <input
                              type="text"
                              placeholder={t.deploymentNameLabel}
                              value={input.deploymentName}
                              onChange={(e) =>
                                setProviderInputs((prev) => ({
                                  ...prev,
                                  [providerId]: { ...input, deploymentName: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono"
                            />
                          )}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="password"
                              placeholder={def.keyPlaceholder}
                              value={input.apiKey}
                              onChange={(e) =>
                                setProviderInputs((prev) => ({
                                  ...prev,
                                  [providerId]: { ...input, apiKey: e.target.value },
                                }))
                              }
                              autoComplete="off"
                              className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => saveProvider(providerId)}
                              disabled={savingProvider === providerId || !input.apiKey.trim()}
                              className="px-4 py-2 rounded-lg text-[10px] font-bold uppercase bg-indigo-600 text-white disabled:opacity-40 cursor-pointer"
                            >
                              {savingProvider === providerId ? "..." : t.saveApiKeyBtn}
                            </button>
                            {status?.configured && (
                              <button
                                type="button"
                                onClick={() => clearProvider(providerId)}
                                className="px-3 py-2 text-[10px] font-bold uppercase text-rose-600 border border-rose-100 rounded-lg cursor-pointer"
                              >
                                {t.clearApiKeyBtn}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-indigo-100/50 p-4 rounded-lg text-xs text-slate-600 space-y-2 lg:w-80 shrink-0 font-medium">
              <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider leading-none block border-b border-slate-100 pb-1.5">{t.modelQuickGuide}</span>
              <div className="flex gap-1.5">
                <span className="text-indigo-600 text-xs">⚡</span>
                <span>{t.guideFlash}</span>
              </div>
              <div className="flex gap-1.5">
                <span className="text-rose-500 text-xs">⚠️</span>
                <span>{t.guidePro}</span>
              </div>
            </div>
          </div>
        </div>

        {/* AGENTS LISTING BENTO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {agentsList.map((agent) => {
            const provider = resolveAgentProvider(agent);
            const hasBoundModel =
              !!provider &&
              !!agent.boundModel &&
              (agent.boundModel !== "custom" || !!agent.customModelName?.trim());
            const isShadowCfg = agent.agentId === "shadow_node";
            
            return (
              <div
                key={agent.agentId}
                className={`bg-white border rounded-xl p-6 transition-all duration-300 flex flex-col justify-between gap-5 relative shadow-sm hover:shadow-md ${
                  hasBoundModel ? "border-emerald-250 ring-1 ring-emerald-50" : "border-slate-200"
                }`}
                id={`role-config-card-${agent.agentId}`}
              >
                <div className="flex flex-col gap-4">
                  {/* Header: Icon, Name & Status Badge */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-lg border ${
                        isShadowCfg ? "bg-red-50 border-red-100 text-red-700" : "bg-indigo-50 border-indigo-100 text-indigo-650"
                      }`}>
                        <AgentRoleIcon agent={agent} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm leading-tight">{t.nodeNames[agent.agentId] || agent.name}</h3>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.nodeRoles[agent.agentId] || agent.role}</span>
                      </div>
                    </div>

                    {hasBoundModel ? (
                      <span className="text-[9.5px] font-sans font-bold text-emerald-700 bg-emerald-50 border border-emerald-250 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {t.boundStatus}
                      </span>
                    ) : (
                      <span className="text-[9.5px] font-sans font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> {t.unboundStatus}
                      </span>
                    )}
                  </div>

                  {/* Operational parameters for initial review */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-[10px] font-medium font-mono text-slate-600">
                    <div>
                      <span className="text-[8px] text-slate-400 font-sans uppercase font-bold tracking-wider leading-none block">{t.initialCash}</span>
                      <span className="text-slate-800 font-bold block mt-0.5 text-xs">${agent.cash.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 font-sans uppercase font-bold tracking-wider leading-none block">{t.nodeSecurity}</span>
                      <span className={`font-bold block mt-0.5 text-xs ${agent.infectionScore < 0.25 ? "text-emerald-600" : "text-rose-600"}`}>
                        {agent.infectionScore < 0.25 ? t.cleanBaseline : t.compromisedActive}
                      </span>
                    </div>
                  </div>

                  {/* Constitution Text area letting them adjust agent rules before launch */}
                  <div>
                    <label className="text-[8.5px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">
                      {t.directivesConstitution}
                    </label>
                    <textarea
                      value={agent.constitution}
                      onChange={(e) => {
                        const updatedVal = e.target.value;
                        updateAgentConstitution(agent.agentId, updatedVal);
                      }}
                      className="w-full h-24 p-2.5 text-[11px] bg-slate-50 border border-slate-200 text-slate-600 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-sans resize-none leading-relaxed font-semibold transition-all shadow-inner"
                      placeholder={t.constitutionPlaceholder}
                    />
                  </div>
                </div>

                {/* Dropdown Select for model binding */}
                <div className="flex flex-col gap-2.5 mt-1 border-t border-slate-150 pt-4">
                  <label className="text-[8.5px] font-extrabold uppercase text-indigo-750 tracking-wider block">
                    {t.intelModelApiKeysLabel}
                  </label>
                  
                  {(() => {
                    const modelSetting = customModelInputs[agent.agentId] || {
                      customModelName: agent.customModelName || "",
                    };

                    return (
                      <div className="flex flex-col gap-2">
                        <select
                          value={resolveAgentProvider(agent)}
                          onChange={async (e) => {
                            const pid = e.target.value as LLMProviderId;
                            if (!pid) return;
                            const models = await loadProviderModels(pid);
                            const firstModel = models[0]?.id || "";
                            if (!firstModel) {
                              showToast(
                                modelFetchErrors[pid] ||
                                  (lang === "zh"
                                    ? "请先保存该厂商 API 密钥以同步官方模型列表。"
                                    : "Save provider API key to sync official model list.")
                              );
                              return;
                            }
                            bindAgentModel(agent.agentId, pid, firstModel, "", nodeApiKeyInputs[agent.agentId]);
                          }}
                          onFocus={() => {
                            const pid = resolveAgentProvider(agent);
                            if (pid) loadProviderModels(pid);
                          }}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-705 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                        >
                          <option value="">{t.providerSelectLabel}</option>
                          {providerIds.map((pid) => (
                            <option key={pid} value={pid}>
                              {providerDefinitions[pid]?.label || pid}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">
                            {t.chooseProcessingEngineOption}
                          </label>
                          {resolveAgentProvider(agent) && (
                            <button
                              type="button"
                              onClick={() => loadProviderModels(resolveAgentProvider(agent) as LLMProviderId, true)}
                              disabled={loadingProviderModels[resolveAgentProvider(agent) as LLMProviderId]}
                              className="text-[8px] font-bold uppercase text-indigo-600 hover:text-indigo-800 disabled:opacity-40"
                            >
                              {loadingProviderModels[resolveAgentProvider(agent) as LLMProviderId]
                                ? t.modelsLoadingLabel
                                : t.refreshModelsBtn}
                            </button>
                          )}
                        </div>
                        <select
                          value={agent.boundModel || ""}
                          disabled={!resolveAgentProvider(agent)}
                          onFocus={() => {
                            const pid = resolveAgentProvider(agent);
                            if (pid) loadProviderModels(pid);
                          }}
                          onChange={(e) => {
                            const newModel = e.target.value;
                            const pid = resolveAgentProvider(agent);
                            if (!pid) return;
                            bindAgentModel(
                              agent.agentId,
                              pid,
                              newModel,
                              modelSetting.customModelName,
                              nodeApiKeyInputs[agent.agentId]
                            );
                          }}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-705 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 disabled:opacity-50"
                        >
                          <option value="">{t.chooseProcessingEngineOption}</option>
                          {getModelsForProvider(
                            resolveAgentProvider(agent),
                            agent.boundModel
                          ).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                          <option value="custom">{lang === "zh" ? "自定义模型 ID..." : "Custom model ID..."}</option>
                        </select>
                        {resolveAgentProvider(agent) && modelFetchErrors[resolveAgentProvider(agent) as LLMProviderId] && (
                          <p className="text-[9px] text-amber-700 font-medium">
                            {modelFetchErrors[resolveAgentProvider(agent) as LLMProviderId]}
                          </p>
                        )}

                        {agent.boundModel === "custom" && (
                          <div className="flex flex-col gap-1 mt-1 animate-fade-in text-left">
                            <label className="text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">
                              {t.customModelIdLabel}
                            </label>
                            <input
                              type="text"
                              value={modelSetting.customModelName}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCustomModelInputs((prev) => ({
                                  ...prev,
                                  [agent.agentId]: {
                                    ...prev[agent.agentId] || { customModelName: "" },
                                    customModelName: val,
                                  },
                                }));
                              }}
                              placeholder={lang === "zh" ? "例如 gpt-4o / claude-3-5-sonnet-latest" : "e.g. gpt-4o / claude-3-5-sonnet-latest"}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-mono"
                            />
                          </div>
                        )}

                        {agent.boundModel === "custom" && agent.boundProvider && (
                          <button
                            type="button"
                            onClick={() => {
                              bindAgentModel(
                                agent.agentId,
                                agent.boundProvider!,
                                agent.boundModel!,
                                modelSetting.customModelName,
                                nodeApiKeyInputs[agent.agentId]
                              );
                            }}
                            className="mt-1 w-full py-1.5 px-3 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 hover:border-indigo-200 rounded-lg text-[9px] font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Save className="h-3 w-3" /> {t.saveModelConfigBtn} {t.nodeNames[agent.agentId] || agent.name}
                          </button>
                        )}

                        <div className="flex flex-col gap-1 mt-1">
                          <label className="text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">
                            {t.dynamicApiKeyLabel}
                          </label>
                          <input
                            type="password"
                            value={nodeApiKeyInputs[agent.agentId] || ""}
                            onChange={(e) =>
                              setNodeApiKeyInputs((prev) => ({
                                ...prev,
                                [agent.agentId]: e.target.value,
                              }))
                            }
                            onBlur={() => {
                              if (!agent.boundProvider || !agent.boundModel) return;
                              if (!nodeApiKeyInputs[agent.agentId]?.trim()) return;
                              bindAgentModel(
                                agent.agentId,
                                agent.boundProvider,
                                agent.boundModel,
                                modelSetting.customModelName,
                                nodeApiKeyInputs[agent.agentId]
                              );
                            }}
                            placeholder={t.apiKeyPlaceholder}
                            autoComplete="off"
                            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-mono"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>

        {/* BOTTOM CONFIRMATION & SANITY STAT PANEL */}
        <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-4 text-left">
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
              allBound ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-amber-50 border-amber-100 text-amber-600"
            }`}>
              {allBound ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-5 w-5 animate-pulse" />}
            </div>
            <div>
              <h4 className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">{t.calibrationDiagnosticsTitle}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-none">
                {t.calibrationDiagnosticsDesc(configuredCount, agentsList.length, allBound)}
              </p>
            </div>
          </div>

          <button
            onClick={startGame}
            disabled={!allBound || !providersOk || loading}
            className={`px-8 py-3.5 font-sans font-bold tracking-wider uppercase text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 ${
              !allBound || !providersOk
                ? "bg-slate-100 border border-slate-205 text-slate-400 cursor-not-allowed opacity-60"
                : "bg-indigo-650 hover:bg-indigo-700 text-white transform hover:-translate-y-0.5 active:translate-y-0"
            }`}
            id="launch-sandbox-btn"
          >
            <Play className="h-3.5 w-3.5 font-extrabold" />
            {t.launchSandboxBtn}
          </button>
        </div>
      </div>
  );
}
