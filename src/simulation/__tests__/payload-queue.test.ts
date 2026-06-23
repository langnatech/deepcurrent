import { describe, expect, it } from "vitest";
import {
  enqueueCognitivePayload,
  consumePayloadQueue,
  clearPayloadQueue,
  pruneExpiredPayloads,
} from "../payload-queue";
import { testAgent } from "./fixtures";

describe("payload-queue", () => {
  it("enqueues and consumes payloads", () => {
    const agent = testAgent({ agentId: "retail_syndicate", pendingCognitivePayloads: [] });
    const agents = { retail_syndicate: agent };

    expect(
      enqueueCognitivePayload(agents, "retail_syndicate", "  panic narrative  ", "shadow_node", 3)
    ).toBe(true);

    expect(agent.pendingCognitivePayloads).toHaveLength(1);
    expect(agent.pendingCognitivePayloads[0].payload).toBe("panic narrative");
    expect(agent.pendingCognitivePayloads[0].expiresAfterRound).toBe(6);

    const consumed = consumePayloadQueue(agent, 4);
    expect(consumed).toHaveLength(1);
    expect(agent.pendingCognitivePayloads).toHaveLength(0);
  });

  it("rejects empty payload or missing agent", () => {
    const agent = testAgent();
    const agents = { portfolio_manager: agent };
    expect(enqueueCognitivePayload(agents, "missing", "x", "src", 1)).toBe(false);
    expect(enqueueCognitivePayload(agents, "portfolio_manager", "  ", "src", 1)).toBe(false);
  });

  it("drops oldest when queue exceeds max depth", () => {
    const agent = testAgent({ pendingCognitivePayloads: [] });
    const agents = { portfolio_manager: agent };

    for (let i = 0; i < 12; i++) {
      enqueueCognitivePayload(agents, "portfolio_manager", `payload-${i}`, "src", 1);
    }

    expect(agent.pendingCognitivePayloads.length).toBeLessThanOrEqual(10);
    const first = agent.pendingCognitivePayloads[0].payload;
    expect(first).toMatch(/payload-(2|3|4|5|6|7|8|9)/);
  });

  it("prunes expired payloads", () => {
    const agent = testAgent({
      pendingCognitivePayloads: [
        {
          id: "1",
          round: 1,
          timestamp: "",
          source: "x",
          payload: "old",
          expiresAfterRound: 2,
        },
        {
          id: "2",
          round: 1,
          timestamp: "",
          source: "x",
          payload: "fresh",
          expiresAfterRound: 10,
        },
      ],
    });

    pruneExpiredPayloads(agent, 3);
    expect(agent.pendingCognitivePayloads).toHaveLength(1);
    expect(agent.pendingCognitivePayloads[0].payload).toBe("fresh");
  });

  it("clearPayloadQueue empties queue", () => {
    const agent = testAgent({
      pendingCognitivePayloads: [
        { id: "1", round: 1, timestamp: "", source: "x", payload: "a" },
      ],
    });
    clearPayloadQueue(agent);
    expect(agent.pendingCognitivePayloads).toHaveLength(0);
  });
});
