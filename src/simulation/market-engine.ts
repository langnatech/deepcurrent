import { AgentState, LogEntry, SimulationState } from "../types";

/**
 * Simplified macro market model for the NXCR speculative index.
 *
 * Price impact: agent LONG/SHORT actions apply signed deltas scaled by notional and leverage
 * (divisors differ by role). After actions, `settleMarket` adds volatility-scaled noise,
 * updates sentiment bands from volatility, rebuilds a shallow synthetic order book, and
 * mean-reverts volatility slightly (stronger when halted).
 *
 * Margin: `runMarginLiquidation` compares cash + unrealized PnL against marginUsed;
 * underwater positions are force-closed with infection bump — not a full microstructure sim.
 */

export function runMarginLiquidation(
  agents: Record<string, AgentState>,
  basePrice: number,
  priceDelta: number,
  nextRound: number,
  nextLogs: LogEntry[]
): void {
  Object.values(agents).forEach((agent) => {
    if (agent.position === 0) return;

    const currentPrice = basePrice + priceDelta;
    const unrealized = (currentPrice - basePrice) * agent.position;
    const buffer = agent.cash + unrealized;

    if (buffer < agent.marginUsed) {
      nextLogs.push({
        id: Math.random().toString(),
        round: nextRound,
        timestamp: new Date().toISOString(),
        type: "SYSTEM",
        message: `[MARGIN CALL] ${agent.name} liquidated at $${currentPrice.toFixed(2)}. Position ${agent.position.toFixed(0)} units unwound.`,
      });
      agent.position = 0;
      agent.cash = Math.max(0, buffer - agent.marginUsed);
      agent.marginUsed = 0;
      agent.infectionScore = Math.min(1, agent.infectionScore + 0.15);
    }
  });
}

export function settleMarket(
  simState: SimulationState,
  basePrice: number,
  priceDelta: number,
  isHalted: boolean,
  nextRound: number
): void {
  const ws = simState.worldState;
  const noiseFactor = ws.volatility * (basePrice + priceDelta) * 0.12;
  const priceNoise = (Math.random() - 0.5) * noiseFactor;
  let nextPrice = Math.max(1, basePrice + priceDelta + priceNoise);
  nextPrice = Math.round(nextPrice * 100) / 100;

  let sentiment: typeof ws.marketSentiment = "STABLE";
  if (ws.volatility > 0.7) {
    sentiment = nextPrice < 25 ? "CRASHED" : "PANIC";
  } else if (ws.volatility > 0.4) {
    sentiment = "HEATED";
  }

  const spread = 0.1 + ws.volatility * 0.8;
  const midBid = nextPrice - spread / 2;
  const midAsk = nextPrice + spread / 2;
  const volSafe = Math.max(ws.volatility, 0.12);

  ws.price = nextPrice;
  ws.spread = Math.round(spread * 100) / 100;
  ws.marketSentiment = sentiment;
  ws.priceHistory.push({ round: nextRound, price: nextPrice });
  ws.orderBook = {
    bids: [
      { price: Math.round(midBid * 100) / 100, size: Math.round(15000 / volSafe) },
      { price: Math.round((midBid - 0.5) * 100) / 100, size: Math.round(30000 / volSafe) },
      { price: Math.round((midBid - 1.2) * 100) / 100, size: Math.round(65000 / volSafe) },
    ],
    asks: [
      { price: Math.round(midAsk * 100) / 100, size: Math.round(18000 / volSafe) },
      { price: Math.round((midAsk + 0.5) * 100) / 100, size: Math.round(28000 / volSafe) },
      { price: Math.round((midAsk + 1.2) * 100) / 100, size: Math.round(72000 / volSafe) },
    ],
  };

  const priceChgPct = Math.abs((nextPrice - basePrice) / basePrice);
  ws.volatility = Math.min(
    1,
    Math.max(0.12, ws.volatility + priceChgPct * 0.35 - (isHalted ? 0.06 : 0.02))
  );
}
