import { AgentState, SimulationState } from "../types";
import {
  getPublicProviderStatus,
  hasAnyProviderConfigured,
  getProviderCredential,
  isProviderConfigured,
  maskApiKey,
} from "./provider-credentials-store";

/** Strip secrets before sending state to the frontend. */
export function toPublicSimulationState(state: SimulationState): SimulationState {
  const agents: Record<string, AgentState> = {};
  for (const [id, agent] of Object.entries(state.agents)) {
    const { boundApiKey: _removed, ...safe } = agent;
    agents[id] = { ...safe, boundApiKey: "" };
  }

  const providerStatus = getPublicProviderStatus();
  const googleCred = getProviderCredential("google");

  return {
    ...state,
    agents,
    providerStatus,
    providersConfigured: hasAnyProviderConfigured(),
    apiKeyConfigured: isProviderConfigured("google"),
    apiKeyMask: googleCred ? maskApiKey(googleCred.apiKey) : null,
  };
}
