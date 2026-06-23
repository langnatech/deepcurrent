import { describe, expect, it, vi, afterEach } from "vitest";
import { runMarginLiquidation, settleMarket } from "../market-engine";
import { createInitialSimulationState } from "../agent-registry";
import { testAgent } from "./fixtures";

describe("market-engine", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("liquidates underwater margin positions", () => {
    const agents = {
      portfolio_manager: testAgent({
        cash: 100,
        position: 1000,
        marginUsed: 500_000,
      }),
    };
    const logs: import("../../types").LogEntry[] = [];

    runMarginLiquidation(agents, 50, -10, 2, logs);

    expect(agents.portfolio_manager.position).toBe(0);
    expect(logs.some((l) => l.message.includes("MARGIN CALL"))).toBe(true);
    expect(agents.portfolio_manager.infectionScore).toBeGreaterThan(0);
  });

  it("settleMarket keeps price at least 1 and updates order book", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    const sim = createInitialSimulationState("test");
    const basePrice = sim.worldState.price;

    settleMarket(sim, basePrice, 0, false, 1);

    expect(sim.worldState.price).toBeGreaterThanOrEqual(1);
    expect(sim.worldState.orderBook.bids.length).toBe(3);
    expect(sim.worldState.orderBook.asks.length).toBe(3);
    expect(sim.worldState.priceHistory.at(-1)?.round).toBe(1);
  });

  it("settleMarket reduces volatility more when halted", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    const simNormal = createInitialSimulationState("test");
    const simHalted = createInitialSimulationState("test");
    const base = 50;
    const vol = 0.5;
    simNormal.worldState.volatility = vol;
    simHalted.worldState.volatility = vol;

    settleMarket(simNormal, base, 0, false, 1);
    settleMarket(simHalted, base, 0, true, 1);

    expect(simHalted.worldState.volatility).toBeLessThanOrEqual(simNormal.worldState.volatility);
  });
});
