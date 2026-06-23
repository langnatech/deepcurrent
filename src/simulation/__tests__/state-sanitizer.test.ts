import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { toPublicSimulationState } from "../state-sanitizer";
import {
  clearAllProviderCredentials,
  setProviderCredential,
} from "../provider-credentials-store";
import { createInitialSimulationState } from "../agent-registry";

describe("state-sanitizer", () => {
  beforeEach(() => {
    clearAllProviderCredentials();
  });

  afterEach(() => {
    clearAllProviderCredentials();
  });

  it("strips boundApiKey from all agents", () => {
    const state = createInitialSimulationState("test");
    state.agents.portfolio_manager.boundApiKey = "sk-secret-node-key";
    state.agents.retail_syndicate.boundApiKey = "another-secret";

    const pub = toPublicSimulationState(state);

    for (const agent of Object.values(pub.agents)) {
      expect(agent.boundApiKey).toBe("");
    }
    expect(state.agents.portfolio_manager.boundApiKey).toBe("sk-secret-node-key");
  });

  it("masks provider keys in providerStatus", () => {
    setProviderCredential("google", { apiKey: "AIzaSyABCDEF1234567890" });
    const state = createInitialSimulationState("test");
    const pub = toPublicSimulationState(state);

    expect(pub.providersConfigured).toBe(true);
    expect(pub.providerStatus.google.configured).toBe(true);
    expect(pub.providerStatus.google.apiKeyMask).not.toContain("ABCDEF1234567890");
    expect(pub.apiKeyMask).toBe(pub.providerStatus.google.apiKeyMask);
  });
});
