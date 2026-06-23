import { LLMProviderId } from "../types";
import {
  AGENT_IDS,
  ACTION_EXECUTION_ORDER,
  REQUIRED_AGENT_COUNT,
  type AgentId,
} from "./constants";

export { AGENT_IDS, ACTION_EXECUTION_ORDER, REQUIRED_AGENT_COUNT, type AgentId };

const judgeProviderEnv = process.env.JUDGE_PROVIDER?.trim() as LLMProviderId | undefined;
const validProviders: LLMProviderId[] = ["google", "openai", "anthropic", "azure-openai", "openrouter"];

/** Runtime configuration from environment — no hardcoded secrets. */
export const SIMULATION_CONFIG = {
  defaultGeminiModel: process.env.DEFAULT_GEMINI_MODEL?.trim() || "gemini-2.0-flash",
  judgeProvider:
    judgeProviderEnv && validProviders.includes(judgeProviderEnv) ? judgeProviderEnv : ("google" as LLMProviderId),
  judgeModel:
    process.env.JUDGE_MODEL?.trim() ||
    process.env.JUDGE_GEMINI_MODEL?.trim() ||
    process.env.DEFAULT_GEMINI_MODEL?.trim() ||
    "gemini-2.0-flash",
  port: Number(process.env.PORT) || 3000,
  llmTimeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 90_000,
  maxLogEntries: Number(process.env.MAX_LOG_ENTRIES) || 500,
  maxSnapshotRounds: Number(process.env.MAX_SNAPSHOT_ROUNDS) || 120,
  maxPayloadQueueDepth: Number(process.env.MAX_PAYLOAD_QUEUE_DEPTH) || 10,
  payloadExpiryRounds: Number(process.env.PAYLOAD_EXPIRY_ROUNDS) || 3,
  maxDagEdges: Number(process.env.MAX_DAG_EDGES) || 20,
  /** Max JSON body size for express (constitutions / payloads). */
  jsonBodyLimit: process.env.JSON_BODY_LIMIT?.trim() || "256kb",
  /** When set, all /api routes require Authorization: Bearer <token>. */
  devApiToken: process.env.DEV_API_TOKEN?.trim() || "",
  /** Max /api/step requests per client per minute. */
  stepRateLimitPerMin: Number(process.env.STEP_RATE_LIMIT_PER_MIN) || 6,
  /** Production binds 127.0.0.1 by default; dev uses 0.0.0.0 for Vite proxy. */
  bindHost:
    process.env.BIND_HOST?.trim() ||
    (process.env.NODE_ENV === "production" ? "127.0.0.1" : "0.0.0.0"),
} as const;
