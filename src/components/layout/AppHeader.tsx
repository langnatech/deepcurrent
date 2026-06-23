import { Globe, Lock } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

export function AppHeader() {
  const {
    t,
    toggleLang,
    simState,
    showApiKeySettings,
    setShowApiKeySettings,
    providerIds,
    providerDefinitions,
    providerInputs,
    setProviderInputs,
    saveProvider,
    clearProvider,
    savingProvider,
  } = useWorkspace();

  return (
    <>
      <nav
        className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 shrink-0 shadow-xs"
        id="workspace-master-header"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            D
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-800">{t.appTitle}</span>
            <span className="hidden sm:inline-block ml-3 px-2 py-0.5 bg-slate-100 text-[10px] text-slate-500 rounded font-semibold tracking-wide uppercase">
              {t.sandboxV}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => setShowApiKeySettings((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1 border text-xs font-bold rounded-lg cursor-pointer transition-all shadow-xs ${
              simState?.providersConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-700 animate-pulse"
            }`}
            id="toggle-api-key-settings"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{simState?.providersConfigured ? t.providersReadyLabel : t.providersNotReadyLabel}</span>
          </button>

          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 hover:text-indigo-800 text-xs font-bold rounded-lg cursor-pointer transition-all shadow-xs"
            id="toggle-language-btn"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{t.switchLang}</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
              {t.activeSession}
            </span>
          </div>
          <div
            className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold"
            title="wuliao1231@gmail.com"
          >
            W
          </div>
        </div>
      </nav>

      {showApiKeySettings && (
        <div
          className="mx-6 mt-3 p-4 bg-white border border-indigo-100 rounded-xl shadow-sm flex flex-col gap-3"
          id="api-key-settings-panel"
        >
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {t.apiKeySettingsTitle}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">{t.globalKeyConfigDesc}</p>
          </div>
          {providerIds.map((providerId) => {
            const def = providerDefinitions[providerId];
            if (!def) return null;
            const status = simState?.providerStatus?.[providerId];
            const input = providerInputs[providerId] || {
              apiKey: "",
              baseUrl: status?.baseUrl || def.defaultBaseUrl || "",
              deploymentName: status?.deploymentName || "",
            };
            return (
              <div
                key={providerId}
                className="flex flex-col sm:flex-row sm:items-center gap-2 border-t border-slate-100 pt-2"
              >
                <span className="text-[10px] font-bold text-slate-700 w-32 shrink-0">{def.label}</span>
                <input
                  type="password"
                  placeholder={def.keyPlaceholder}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg font-mono"
                  value={input.apiKey}
                  onChange={(e) =>
                    setProviderInputs((prev) => ({
                      ...prev,
                      [providerId]: { ...input, apiKey: e.target.value },
                    }))
                  }
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => saveProvider(providerId)}
                  disabled={savingProvider === providerId || !input.apiKey.trim()}
                  className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-bold uppercase rounded-lg disabled:opacity-40 cursor-pointer"
                >
                  {t.saveApiKeyBtn}
                </button>
                {status?.configured && (
                  <button
                    type="button"
                    onClick={() => clearProvider(providerId)}
                    className="px-3 py-1.5 text-rose-600 border border-rose-200 text-[10px] font-bold uppercase rounded-lg cursor-pointer"
                  >
                    {t.clearApiKeyBtn}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
