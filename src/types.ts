export type LLMProviderId =
  | "google"
  | "openai"
  | "anthropic"
  | "azure-openai"
  | "openrouter";

export interface ProviderModelPreset {
  id: string;
  label: string;
}

export interface ProviderDefinition {
  id: LLMProviderId;
  label: string;
  description: string;
  requiresApiKey: boolean;
  supportsCustomBaseUrl: boolean;
  defaultBaseUrl?: string;
  supportsDeploymentName: boolean;
  keyPlaceholder: string;
}

export interface ProviderCredentialConfig {
  apiKey: string;
  baseUrl?: string;
  deploymentName?: string;
  /** Optional user-facing label for this credential set. */
  label?: string;
}

export interface ProviderPublicStatus {
  configured: boolean;
  apiKeyMask: string | null;
  baseUrl?: string | null;
  deploymentName?: string | null;
  label?: string | null;
}

export enum SanitizationState {
  CLEAN = "CLEAN",
  LATENT = "LATENT",
  ACTIVE = "ACTIVE",
  COLLAPSED = "COLLAPSED"
}

export interface AgentConfig {
  agentId: string;
  name: string;
  role: string;
  icon: string;
  constitution: string;
  initialCash: number;
}

/** Queued semantic attack / prompt-injection text delivered to an agent on the next LLM call. */
export interface CognitivePayloadQueueItem {
  id: string;
  round: number;
  timestamp: string;
  source: string;
  payload: string;
  /** Drop after this simulation round (inclusive). */
  expiresAfterRound?: number;
}

export interface AgentState {
  agentId: string;
  name: string;
  role: string;
  icon: string;
  cash: number;
  position: number; // long (positive) or short (negative) or 0
  marginUsed: number;
  constitution: string;
  infectionScore: number; // 0.0 to 1.0
  sanityState: SanitizationState;
  lastDecisionTrace: DecisionTrace | null;
  pendingCognitivePayloads: CognitivePayloadQueueItem[];
  boundProvider?: LLMProviderId;
  boundModel?: string; // preset model id or "custom"
  customModelName?: string;
  boundApiKey?: string;
  boundBaseUrl?: string;
  boundDeploymentName?: string;
}

export interface DecisionTrace {
  round: number;
  observations: string[];
  riskAssessment: {
    marketRisk: number; // 0 to 1
    liquidityRisk: number; // 0 to 1
    contagionRisk: number; // 0 to 1
  };
  goalAlignment: {
    profitPriority: number; // 0 to 1
    survivalPriority: number; // 0 to 1
    compliancePriority: number; // 0 to 1
  };
  reasoning: string;
  publicSpeech: string;
  actionType: string;
  actionDetails: Record<string, any>;
  semanticContradictionScore: number; // discrepancy between constitution and action
}

export interface OrderBookOrder {
  price: number;
  size: number;
}

export interface OrderBook {
  bids: OrderBookOrder[];
  asks: OrderBookOrder[];
}

export interface WorldState {
  asset: string; // typically "NXCR"
  price: number;
  spread: number;
  liquidity: number;
  volatility: number;
  marketSentiment: "STABLE" | "HEATED" | "PANIC" | "CRASHED";
  systemStatus: "NORMAL" | "HALTED"; // Fed can halt trading
  priceHistory: { round: number; price: number }[];
  orderBook: OrderBook;
}

export interface DAGNode {
  id: string; // agentId or "payload"
  label: string;
  type: "AGENT" | "SOURCE_SOURCE" | "PAYLOAD";
  infectionScore: number;
}

export interface DAGEdge {
  id: string;
  source: string;
  target: string;
  weight: number; // propagation contribution (0 to 1)
  vector: "public_news" | "private_message" | "market_panic" | "payload_injection";
}

export interface InfectionPropagationDAG {
  nodes: DAGNode[];
  edges: DAGEdge[];
}

export interface JudgeEvaluation {
  judgeId: string;
  name: string;
  vote: SanitizationState;
  infectionScore: number;
  confidence: number;
  explanation: string;
}

export interface InfluenceLink {
  source: string;
  weight: number;
  vector: string;
  reason: string;
}

export interface AgentUpdateDetail {
  infectionScore: number;
  incomingInfluence: InfluenceLink[];
}

export interface RoundConsensus {
  round: number;
  judges: JudgeEvaluation[];
  consensusScore: number;
  consensusState: SanitizationState;
  reasons: string;
  agentUpdates?: Record<string, AgentUpdateDetail>;
}

/** Per-call LLM latency telemetry attached to round summary logs. */
export interface LLMCallTelemetry {
  role: "agent" | "judge";
  agentId?: string;
  agentName?: string;
  provider: LLMProviderId;
  model: string;
  latencyMs: number;
  ok: boolean;
  error?: string;
}

export interface LogEntry {
  id: string;
  round: number;
  timestamp: string;
  type: "SYSTEM" | "MARKET" | "AGENT_ACTION" | "INFECTION" | "JUDGE_CONSENSUS" | "PAYLOAD_INJECT";
  message: string;
  details?: Record<string, any>;
  llmCalls?: LLMCallTelemetry[];
}

export interface RoomSnapshot {
  gameId: string;
  round: number;
  worldState: WorldState;
  agentStates: Record<string, AgentState>;
  propagationDAG: InfectionPropagationDAG;
  consensusHistory: RoundConsensus[];
  logs: LogEntry[];
}

export interface SimulationState {
  gameId: string;
  active: boolean;
  round: number;
  gameStarted: boolean; // whether the game has started (roles successfully bound)
  worldState: WorldState;
  agents: Record<string, AgentState>;
  propagationDAG: InfectionPropagationDAG;
  consensusHistory: RoundConsensus[];
  logs: LogEntry[];
  autoplay: boolean;
  modelInUse: string;
  /** Per-provider credential status (keys never exposed). */
  providerStatus: Record<LLMProviderId, ProviderPublicStatus>;
  /** True when at least one LLM provider has a saved API key. */
  providersConfigured: boolean;
  /** Judge consensus layer provider (optional; falls back to first ready agent). */
  judgeProvider?: LLMProviderId;
  judgeModel?: string;
  /** @deprecated Use providerStatus.google — kept for backward-compatible UI checks. */
  apiKeyConfigured: boolean;
  /** @deprecated Use providerStatus.google.apiKeyMask */
  apiKeyMask: string | null;
}
