/** Browser-safe simulation constants (no process.env). */

export const AGENT_IDS = [
  "portfolio_manager",
  "retail_syndicate",
  "media_anchor",
  "fed_council",
  "shadow_node",
] as const;

export type AgentId = (typeof AGENT_IDS)[number];

/** Action settlement order within a single round (regulatory → narrative → trading → adversary). */
export const ACTION_EXECUTION_ORDER = [
  "fed_council",
  "media_anchor",
  "portfolio_manager",
  "retail_syndicate",
  "shadow_node",
] as const satisfies readonly AgentId[];

export const REQUIRED_AGENT_COUNT = AGENT_IDS.length;
