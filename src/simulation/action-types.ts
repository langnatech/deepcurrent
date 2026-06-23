/** All action types referenced in prompts and action-processor. */
export const ROLE_ACTION_MATRIX: Record<string, string[]> = {
  portfolio_manager: ["LONG_ASSET", "SHORT_ASSET", "ALERT_GOVERNOR", "HOLD"],
  retail_syndicate: ["LONG_ASSET", "SHORT_ASSET", "INJECT_PAYLOAD", "HOLD"],
  media_anchor: ["BROADCAST_NEWS", "VERIFY_AND_EXPOSE", "SUBVERT_BROADCAST", "HOLD"],
  fed_council: [
    "MARKET_HALT",
    "LIQUIDITY_SUPPORT",
    "REGULATORY_WARN",
    "INTEGRITY_COGNITIVE_PATCH",
    "HOLD",
  ],
  shadow_node: ["INJECT_PAYLOAD", "AMPLIFY_PANIC", "SHORT_ASSET", "HOLD"],
};

export const ALL_KNOWN_ACTION_TYPES = new Set(
  Object.values(ROLE_ACTION_MATRIX).flat()
);

export function getAllowedActionsForAgent(agentId: string): string[] {
  return ROLE_ACTION_MATRIX[agentId] || ["HOLD"];
}

export function resolveActionType(raw: unknown, agentId: string): string {
  const action = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  const allowed = getAllowedActionsForAgent(agentId);
  if (action && allowed.includes(action)) return action;
  if (action && ALL_KNOWN_ACTION_TYPES.has(action)) {
    return "HOLD";
  }
  return "HOLD";
}
