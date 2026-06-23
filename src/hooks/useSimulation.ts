import { useCallback, useEffect, useState } from "react";
import { AgentState, SimulationState } from "../types";
import {
  ApiError,
  fetchSimulationState,
  resetSimulation as apiReset,
  startGame as apiStartGame,
  stepSimulation as apiStep,
} from "../api/client";
import { inferProviderFromModelId } from "../simulation/agent-llm-migration";

function normalizeAgentProviders(state: SimulationState): SimulationState {
  Object.values(state.agents).forEach((agent) => {
    if (!agent.boundProvider && agent.boundModel) {
      agent.boundProvider = inferProviderFromModelId(
        agent.boundModel === "custom" ? agent.customModelName || "" : agent.boundModel
      );
    }
  });
  return state;
}

export function useSimulation(onStateLoaded?: () => void) {
  const [simState, setSimState] = useState<SimulationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  const fetchState = useCallback(async () => {
    try {
      const data = normalizeAgentProviders(await fetchSimulationState());
      setSimState(data);
      setErrorText(null);
      onStateLoaded?.();
    } catch (err) {
      console.error(err);
      setErrorText("Connection to DeepCurrent Orchestrator offline. Check server status.");
    } finally {
      setLoading(false);
    }
  }, [onStateLoaded]);

  const stepRound = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiStep();
      if (data.success) {
        setSimState(data.state);
        setErrorText(null);
      }
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.details || err.message
          : err instanceof Error
            ? err.message
            : String(err);
      console.error(err);
      setErrorText(msg);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const resetSimulation = useCallback(async () => {
    const confirm = window.confirm(
      "Reset entire Project DeepCurrent Sandbox database to baseline parameter configuration?"
    );
    if (!confirm) return false;
    try {
      setLoading(true);
      const data = await apiReset();
      if (data.success) {
        setSimState(data.state);
        setErrorText(null);
      }
      return true;
    } catch (err) {
      console.error(err);
      setErrorText("Failed to reset simulation state.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const startGame = useCallback(async () => {
    if (!simState) return false;
    try {
      setLoading(true);
      const constitutions: Record<string, string> = {};
      for (const [agentId, agent] of Object.entries(simState.agents) as [string, AgentState][]) {
        if (agent.constitution?.trim()) {
          constitutions[agentId] = agent.constitution.trim();
        }
      }
      const data = await apiStartGame(constitutions);
      if (data.success) {
        setSimState(data.state);
        setErrorText(null);
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : String(err);
      console.error(err);
      setErrorText(msg || "Failed to launch alignment sandbox.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [simState]);

  const updateAgentConstitution = useCallback((agentId: string, constitution: string) => {
    setSimState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        agents: {
          ...prev.agents,
          [agentId]: { ...prev.agents[agentId], constitution },
        },
      };
    });
  }, []);

  useEffect(() => {
    void fetchState();
  }, [fetchState]);

  return {
    simState,
    setSimState,
    loading,
    setLoading,
    errorText,
    setErrorText,
    fetchState,
    stepRound,
    resetSimulation,
    startGame,
    updateAgentConstitution,
  };
}
