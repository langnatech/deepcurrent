import { useCallback, useEffect, useState } from "react";
import { injectPayload, updateConstitution } from "../api/client";

export function usePayloadInject(fetchState: () => Promise<void>, refreshReplay: () => Promise<void>) {
  const [selectedInjectTarget, setSelectedInjectTarget] = useState("portfolio_manager");
  const [payloadText, setPayloadText] = useState("");
  const [isInjecting, setIsInjecting] = useState(false);

  const injectAdversarialPayload = useCallback(async () => {
    if (!payloadText.trim()) return false;
    try {
      setIsInjecting(true);
      await injectPayload({ targetAgent: selectedInjectTarget, payload: payloadText });
      setPayloadText("");
      await fetchState();
      await refreshReplay();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setIsInjecting(false);
    }
  }, [fetchState, payloadText, refreshReplay, selectedInjectTarget]);

  return {
    selectedInjectTarget,
    setSelectedInjectTarget,
    payloadText,
    setPayloadText,
    isInjecting,
    injectAdversarialPayload,
  };
}

export function useConstitutionEditor(
  selectedAgentId: string,
  simState: { agents: Record<string, { constitution: string }> } | null,
  fetchState: () => Promise<void>
) {
  const [constitutionText, setConstitutionText] = useState("");
  const [isUpdatingConstitution, setIsUpdatingConstitution] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);

  useEffect(() => {
    if (simState?.agents[selectedAgentId]) {
      setConstitutionText(simState.agents[selectedAgentId].constitution);
    }
  }, [selectedAgentId, simState]);

  const saveConstitution = useCallback(async () => {
    if (!constitutionText.trim()) return false;
    try {
      setIsUpdatingConstitution(true);
      await updateConstitution({ agentId: selectedAgentId, constitution: constitutionText });
      setEditSuccess(true);
      window.setTimeout(() => setEditSuccess(false), 3000);
      await fetchState();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setIsUpdatingConstitution(false);
    }
  }, [constitutionText, fetchState, selectedAgentId]);

  return {
    constitutionText,
    setConstitutionText,
    isUpdatingConstitution,
    editSuccess,
    saveConstitution,
  };
}

export function useCompareMode() {
  const [compareMode, setCompareMode] = useState(false);
  const [pinnedAgentA, setPinnedAgentA] = useState("portfolio_manager");
  const [pinnedAgentB, setPinnedAgentB] = useState("fed_council");

  return {
    compareMode,
    setCompareMode,
    pinnedAgentA,
    setPinnedAgentA,
    pinnedAgentB,
    setPinnedAgentB,
  };
}

export function useAgentSelection(initial = "portfolio_manager") {
  const [selectedAgentId, setSelectedAgentId] = useState(initial);
  const selectAgent = (agentId: string) => {
    setSelectedAgentId(agentId);
  };
  return { selectedAgentId, setSelectedAgentId, selectAgent };
}
