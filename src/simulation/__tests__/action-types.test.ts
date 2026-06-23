import { describe, expect, it } from "vitest";
import { resolveActionType, getAllowedActionsForAgent } from "../action-types";

describe("action-types", () => {
  it("returns allowed actions per role", () => {
    expect(getAllowedActionsForAgent("fed_council")).toContain("MARKET_HALT");
    expect(getAllowedActionsForAgent("shadow_node")).toContain("INJECT_PAYLOAD");
  });

  it("accepts allowed action for agent", () => {
    expect(resolveActionType("LONG_ASSET", "portfolio_manager")).toBe("LONG_ASSET");
    expect(resolveActionType("long_asset", "portfolio_manager")).toBe("LONG_ASSET");
  });

  it("maps known-but-disallowed action to HOLD", () => {
    expect(resolveActionType("MARKET_HALT", "portfolio_manager")).toBe("HOLD");
  });

  it("maps unknown action to HOLD", () => {
    expect(resolveActionType("TELEPORT_ASSETS", "portfolio_manager")).toBe("HOLD");
  });
});
