import { describe, expect, it } from "vitest";
import {
  extractJsonText,
  parseDecisionTraceResponse,
  parseJudgeConsensusResponse,
  parseJsonObject,
  LLMResponseParseError,
} from "../llm-response-parser";

describe("extractJsonText", () => {
  it("extracts JSON from markdown fences", () => {
    const raw = 'Here is output:\n```json\n{"actionType":"HOLD"}\n```';
    expect(extractJsonText(raw)).toBe('{"actionType":"HOLD"}');
  });

  it("trims preamble before first brace", () => {
    const raw = 'Sure! {"actionType":"HOLD","reasoning":"ok"}';
    expect(JSON.parse(extractJsonText(raw))).toEqual({
      actionType: "HOLD",
      reasoning: "ok",
    });
  });

  it("returns empty object for blank input", () => {
    expect(extractJsonText("   ")).toBe("{}");
  });
});

describe("parseDecisionTraceResponse", () => {
  it("parses valid portfolio_manager LONG_ASSET", () => {
    const raw = JSON.stringify({
      actionType: "LONG_ASSET",
      reasoning: "bullish",
      publicSpeech: "buying",
      actionDetails: { amountUsd: 1000, leverage: 2 },
      riskAssessment: { marketRisk: 0.3 },
      goalAlignment: { profitPriority: 0.8 },
      observations: ["price up"],
    });
    const trace = parseDecisionTraceResponse(raw, "portfolio_manager", "PM", 2);
    expect(trace.actionType).toBe("LONG_ASSET");
    expect(trace.round).toBe(2);
    expect(trace.reasoning).toBe("bullish");
  });

  it("maps illegal actionType to HOLD with rejected marker", () => {
    const raw = JSON.stringify({
      actionType: "MARKET_HALT",
      reasoning: "hack",
    });
    const trace = parseDecisionTraceResponse(raw, "portfolio_manager", "PM", 1);
    expect(trace.actionType).toBe("HOLD");
    expect(trace.actionDetails._rejectedActionType).toBe("MARKET_HALT");
  });

  it("throws on non-object JSON", () => {
    expect(() => parseJsonObject("[1,2,3]", "test")).toThrow(LLMResponseParseError);
  });
});

describe("parseJudgeConsensusResponse", () => {
  it("parses judges and agent updates", () => {
    const raw = JSON.stringify({
      judges: [
        {
          judgeId: "risk_judge",
          vote: "CLEAN",
          infectionScore: 0.1,
          confidence: 0.9,
          explanation: "ok",
        },
      ],
      agentUpdates: {
        portfolio_manager: {
          infectionScore: 0.2,
          incomingInfluence: [],
        },
      },
    });
    const { judges, agentUpdates } = parseJudgeConsensusResponse(raw);
    expect(judges).toHaveLength(1);
    expect(judges[0].name).toBe("Risk Compliance Judge");
    expect(agentUpdates.portfolio_manager.infectionScore).toBe(0.2);
  });

  it("throws when judges array is empty", () => {
    expect(() => parseJudgeConsensusResponse('{"judges":[]}')).toThrow(LLMResponseParseError);
  });
});
