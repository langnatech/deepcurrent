import { createContext, useContext, useCallback, useState, useEffect, type ReactNode } from "react";
import { useLocale } from "../hooks/useLocale";
import { useToast } from "../hooks/useToast";
import { useSimulation } from "../hooks/useSimulation";
import { useProviderConfig } from "../hooks/useProviderConfig";
import { useReplay } from "../hooks/useReplay";
import { useAutoplay } from "../hooks/useAutoplay";
import {
  useAgentSelection,
  useCompareMode,
  useConstitutionEditor,
  usePayloadInject,
} from "../hooks/useSandboxUi";

function useWorkspaceValue() {
  const locale = useLocale();
  const { toasts, showToast, dismiss } = useToast();
  const [showApiKeySettings, setShowApiKeySettings] = useState(false);
  const [autoplayActive, setAutoplayActive] = useState(false);

  const simulation = useSimulation();
  const providers = useProviderConfig({
    simState: simulation.simState,
    setSimState: simulation.setSimState,
    setLoading: simulation.setLoading,
    lang: locale.lang,
    showToast,
  });

  const replay = useReplay(simulation.simState);
  const agentUi = useAgentSelection();
  const compare = useCompareMode();
  const payload = usePayloadInject(simulation.fetchState, replay.refreshReplayIndex);
  const constitution = useConstitutionEditor(
    agentUi.selectedAgentId,
    simulation.simState,
    simulation.fetchState
  );

  useEffect(() => {
    void providers.fetchProviders();
    void replay.refreshReplayIndex();
  }, [providers.fetchProviders, replay.refreshReplayIndex]);

  const stepRound = useCallback(async () => {
    const ok = await simulation.stepRound();
    if (ok) await replay.refreshReplayIndex();
    return ok;
  }, [replay, simulation]);

  const resetSimulation = useCallback(async () => {
    setAutoplayActive(false);
    replay.setIsReplaying(false);
    const ok = await simulation.resetSimulation();
    if (ok) replay.clearReplay();
    return ok;
  }, [replay, simulation]);

  const startGame = useCallback(async () => {
    const ok = await simulation.startGame();
    if (ok) await replay.refreshReplayIndex();
    return ok;
  }, [replay, simulation]);

  useAutoplay(stepRound, autoplayActive, simulation.simState?.gameStarted ?? false);

  const selectAgent = (agentId: string) => {
    agentUi.setSelectedAgentId(agentId);
    payload.setSelectedInjectTarget(agentId);
  };

  return {
    ...locale,
    toasts,
    showToast,
    dismissToast: dismiss,
    showApiKeySettings,
    setShowApiKeySettings,
    autoplayActive,
    setAutoplayActive,
    ...simulation,
    ...providers,
    ...replay,
    ...agentUi,
    selectAgent,
    ...compare,
    ...payload,
    ...constitution,
    stepRound,
    resetSimulation,
    startGame,
    updateAgentConstitution: simulation.updateAgentConstitution,
  };
}

export type Workspace = ReturnType<typeof useWorkspaceValue>;

const WorkspaceContext = createContext<Workspace | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const value = useWorkspaceValue();
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): Workspace {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}
