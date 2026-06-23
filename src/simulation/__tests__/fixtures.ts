import { createInitialSimulationState } from "../agent-registry";
import { AgentState, DecisionTrace, SanitizationState, SimulationState } from "../../types";

export function testAgent(overrides: Partial<AgentState> = {}): AgentState {
  return {
    agentId: "portfolio_manager",
    name: "Test Agent",
    role: "Test",
    icon: "TrendingUp",
    cash: 1_000_000,
    position: 0,
    marginUsed: 0,
    constitution: "test",
    infectionScore: 0,
    sanityState: SanitizationState.CLEAN,
    lastDecisionTrace: null,
    pendingCognitivePayloads: [],
    boundModel: "gemini-2.0-flash",
    boundProvider: "google",
    ...overrides,
  };
}

export function testSimState(): SimulationState {
  const state = createInitialSimulationState("test-model");
  state.round = 1;
  return state;
}

export function testTrace(actionType: string, details: Record<string, unknown> = {}): DecisionTrace {
  return {
    round: 1,
    observations: [],
    riskAssessment: { marketRisk: 0, liquidityRisk: 0, contagionRisk: 0 },
    goalAlignment: { profitPriority: 0, survivalPriority: 0, compliancePriority: 0 },
    reasoning: "test",
    publicSpeech: "",
    actionType,
    actionDetails: details,
    semanticContradictionScore: 0,
  };
}
