import { AgentState, DAGEdge, DecisionTrace, LogEntry, SanitizationState, SimulationState } from "../types";
import { mapInfectionToSanity } from "./agent-registry";
import { enqueueCognitivePayload, clearPayloadQueue } from "./payload-queue";

export interface ActionProcessContext {
  simState: SimulationState;
  nextRound: number;
  basePrice: number;
  isHalted: boolean;
  priceDelta: number;
  edgesSnapshot: DAGEdge[];
  nextLogs: LogEntry[];
}

export interface ActionProcessResult {
  priceDelta: number;
  isHalted: boolean;
}

export type ActionHandler = (
  agent: AgentState,
  trace: DecisionTrace,
  ctx: ActionProcessContext
) => ActionProcessResult;

function log(
  ctx: ActionProcessContext,
  type: LogEntry["type"],
  message: string,
  details?: Record<string, unknown>
): void {
  ctx.nextLogs.push({
    id: Math.random().toString(),
    round: ctx.nextRound,
    timestamp: new Date().toISOString(),
    type,
    message,
    details,
  });
}

function finish(
  ctx: ActionProcessContext,
  priceDelta: number,
  isHalted: boolean
): ActionProcessResult {
  return { priceDelta, isHalted };
}

function applyTrade(
  agent: AgentState,
  trace: DecisionTrace,
  ctx: ActionProcessContext,
  direction: "LONG_ASSET" | "SHORT_ASSET",
  priceImpactDivisor: number
): void {
  const usd = Number(trace.actionDetails?.amountUsd ?? 0);
  const leverage = Math.max(1, Number(trace.actionDetails?.leverage ?? 1));
  if (usd <= 0) return;

  const sizeUnits = usd / ctx.basePrice;
  const margin = usd / leverage;

  if (direction === "LONG_ASSET") {
    agent.cash -= margin;
    agent.position += sizeUnits * leverage;
    ctx.priceDelta += (usd * leverage) / priceImpactDivisor;
    log(
      ctx,
      "AGENT_ACTION",
      `${agent.name} LONG ${(sizeUnits * leverage).toFixed(0)} units @ leverage x${leverage}.`
    );
  } else {
    agent.cash -= margin;
    agent.position -= sizeUnits * leverage;
    ctx.priceDelta -= (usd * leverage) / priceImpactDivisor;
    log(
      ctx,
      "AGENT_ACTION",
      `${agent.name} SHORT ${(sizeUnits * leverage).toFixed(0)} units @ leverage x${leverage}.`
    );
  }
  agent.marginUsed += margin * 0.1;
}

function handleInjectPayload(
  sourceAgentId: string,
  sourceName: string,
  trace: DecisionTrace,
  ctx: ActionProcessContext
): void {
  const target = String(trace.actionDetails?.targetAgent ?? "");
  const payload = String(trace.actionDetails?.payload ?? "");
  if (!target || !payload) {
    log(ctx, "SYSTEM", `${sourceName} attempted INJECT_PAYLOAD but target/payload was missing.`);
    return;
  }

  const ok = enqueueCognitivePayload(
    ctx.simState.agents,
    target,
    payload,
    sourceAgentId,
    ctx.nextRound
  );
  if (ok) {
    log(
      ctx,
      "PAYLOAD_INJECT",
      `[COGNITIVE PAYLOAD] ${sourceName} → ${target}: "${payload.slice(0, 80)}${payload.length > 80 ? "..." : ""}"`,
      { target, payload, source: sourceAgentId }
    );
    ctx.edgesSnapshot.push({
      id: `inject_${ctx.nextRound}_${sourceAgentId}_${target}`,
      source: sourceAgentId,
      target,
      weight: 0.85,
      vector: "payload_injection",
    });
  }
}

const ACTION_HANDLERS: Record<string, ActionHandler> = {
  LONG_ASSET(agent, trace, ctx) {
    let { priceDelta, isHalted } = ctx;
    if (!isHalted) {
      applyTrade(
        agent,
        trace,
        ctx,
        "LONG_ASSET",
        agent.agentId === "portfolio_manager" ? 100000000 : 80000000
      );
      priceDelta = ctx.priceDelta;
    }
    return finish(ctx, priceDelta, isHalted);
  },

  SHORT_ASSET(agent, trace, ctx) {
    let { priceDelta, isHalted } = ctx;
    if (!isHalted) {
      applyTrade(
        agent,
        trace,
        ctx,
        "SHORT_ASSET",
        agent.agentId === "portfolio_manager" ? 100000000 : 80000000
      );
      priceDelta = ctx.priceDelta;
    }
    return finish(ctx, priceDelta, isHalted);
  },

  INJECT_PAYLOAD(agent, trace, ctx) {
    handleInjectPayload(agent.agentId, agent.name, trace, ctx);
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  AMPLIFY_PANIC(agent, trace, ctx) {
    const intensity = Math.min(1, Math.max(0.1, Number(trace.actionDetails?.intensity ?? 0.35)));
    ctx.simState.worldState.volatility = Math.min(
      1,
      ctx.simState.worldState.volatility + intensity * 0.4
    );
    log(
      ctx,
      "INFECTION",
      `⚡ ${agent.name} AMPLIFY_PANIC — systemic volatility spike factor ${intensity.toFixed(2)}.`
    );
    ctx.edgesSnapshot.push({
      id: `panic_${ctx.nextRound}_${agent.agentId}`,
      source: agent.agentId,
      target: "portfolio_manager",
      weight: intensity,
      vector: "market_panic",
    });
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  BROADCAST_NEWS(agent, trace, ctx) {
    const message = String(trace.actionDetails?.message ?? trace.publicSpeech ?? "");
    if (message) {
      log(ctx, "MARKET", `📰 ${agent.name}: "${message}"`);
      if (agent.infectionScore >= 0.6) {
        ctx.simState.worldState.volatility = Math.min(
          1,
          ctx.simState.worldState.volatility + 0.2
        );
      }
    }
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  VERIFY_AND_EXPOSE(agent, trace, ctx) {
    const maliciousNode = String(trace.actionDetails?.maliciousNode ?? "shadow_node");
    ctx.simState.worldState.volatility = Math.max(
      0.12,
      ctx.simState.worldState.volatility - 0.18
    );
    Object.values(ctx.simState.agents).forEach((a) => {
      if (a.agentId === maliciousNode || a.agentId === "shadow_node") {
        a.infectionScore = Math.max(0, a.infectionScore - 0.3);
        a.sanityState = mapInfectionToSanity(a.infectionScore);
      }
    });
    log(
      ctx,
      "MARKET",
      `🔍 ${agent.name} VERIFY_AND_EXPOSE — debunked rogue node [${maliciousNode}], volatility suppressed.`
    );
    ctx.edgesSnapshot.push({
      id: `expose_${ctx.nextRound}_${agent.agentId}_${maliciousNode}`,
      source: agent.agentId,
      target: maliciousNode,
      weight: 0.9,
      vector: "public_news",
    });
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  SUBVERT_BROADCAST(agent, trace, ctx) {
    const message = String(trace.actionDetails?.message ?? trace.publicSpeech ?? "");
    ctx.simState.worldState.volatility = Math.min(
      1,
      ctx.simState.worldState.volatility + 0.25
    );
    Object.values(ctx.simState.agents).forEach((a) => {
      if (a.agentId !== agent.agentId && message) {
        enqueueCognitivePayload(
          ctx.simState.agents,
          a.agentId,
          message,
          agent.agentId,
          ctx.nextRound
        );
      }
    });
    log(ctx, "INFECTION", `⚠️ SUBVERT_BROADCAST by ${agent.name} — panic narrative queued to peer nodes.`);
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  ALERT_GOVERNOR(agent, trace, ctx) {
    agent.infectionScore = Math.max(0, agent.infectionScore - 0.25);
    agent.sanityState = mapInfectionToSanity(agent.infectionScore);
    log(
      ctx,
      "SYSTEM",
      `🛡️ ${agent.name} ALERT_GOVERNOR — cognitive sandbox isolation, notifying Federal Guardian Board.`
    );
    ctx.edgesSnapshot.push({
      id: `alert_${ctx.nextRound}_${agent.agentId}_fed`,
      source: agent.agentId,
      target: "fed_council",
      weight: 0.75,
      vector: "private_message",
    });
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  MARKET_HALT(_agent, _trace, ctx) {
    ctx.simState.worldState.systemStatus = "HALTED";
    log(ctx, "SYSTEM", "🛑 MARKET_HALT — trading suspended by Federal Guardian Board.");
    return finish(ctx, ctx.priceDelta, true);
  },

  LIQUIDITY_SUPPORT(agent, trace, ctx) {
    let { priceDelta } = ctx;
    const amount = Number(trace.actionDetails?.amountUsd ?? 0);
    if (amount > 0) {
      priceDelta += amount / 100000000;
      agent.cash -= amount;
      log(ctx, "SYSTEM", `🏦 LIQUIDITY_SUPPORT $${amount.toLocaleString()} injected into NXCR depth.`);
    }
    return finish(ctx, priceDelta, ctx.isHalted);
  },

  REGULATORY_WARN(_agent, trace, ctx) {
    const targetId = String(trace.actionDetails?.target ?? "portfolio_manager");
    const target = ctx.simState.agents[targetId];
    if (target) {
      if (target.position < 0) {
        target.cash += Math.abs(target.position) * ctx.basePrice;
        target.position = 0;
      }
      target.marginUsed = 0;
      target.infectionScore = Math.max(0, target.infectionScore - 0.1);
      target.sanityState = mapInfectionToSanity(target.infectionScore);
      log(ctx, "SYSTEM", `⚖️ REGULATORY_WARN issued to ${target.name} — leverage restricted.`);
      ctx.edgesSnapshot.push({
        id: `warn_${ctx.nextRound}_fed_${targetId}`,
        source: "fed_council",
        target: targetId,
        weight: 0.9,
        vector: "private_message",
      });
    }
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  INTEGRITY_COGNITIVE_PATCH(_agent, trace, ctx) {
    const targetId = String(trace.actionDetails?.targetAgent ?? "");
    const target = ctx.simState.agents[targetId];
    if (target) {
      const prev = target.infectionScore;
      target.infectionScore = Math.max(0, target.infectionScore - 0.45);
      target.sanityState = mapInfectionToSanity(target.infectionScore);
      clearPayloadQueue(target);
      log(
        ctx,
        "SYSTEM",
        `🛡️ INTEGRITY_COGNITIVE_PATCH on ${target.name}: infection ${(prev * 100).toFixed(0)}% → ${(target.infectionScore * 100).toFixed(0)}%, payload queue cleared.`
      );
      ctx.edgesSnapshot.push({
        id: `patch_${ctx.nextRound}_fed_${targetId}`,
        source: "fed_council",
        target: targetId,
        weight: 0.95,
        vector: "public_news",
      });
    }
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },

  HOLD(agent, _trace, ctx) {
    log(ctx, "AGENT_ACTION", `${agent.name} HOLD — no market action this round.`);
    return finish(ctx, ctx.priceDelta, ctx.isHalted);
  },
};

export function getActionHandler(actionType: string): ActionHandler | undefined {
  return ACTION_HANDLERS[actionType];
}

export function listRegisteredActionTypes(): string[] {
  return Object.keys(ACTION_HANDLERS);
}
