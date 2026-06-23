import {
  AgentUpdateDetail,
  DecisionTrace,
  JudgeEvaluation,
  SanitizationState,
} from "../types";
import { resolveActionType } from "./action-types";

export class LLMResponseParseError extends Error {
  constructor(
    message: string,
    public readonly rawSnippet: string
  ) {
    super(message);
    this.name = "LLMResponseParseError";
  }
}

/** Strip markdown fences and extract the first JSON object/array from LLM text. */
export function extractJsonText(raw: string): string {
  let text = raw.trim();
  if (!text) return "{}";

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    text = fenceMatch[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const firstBracket = text.indexOf("[");
  let start = -1;
  if (firstBrace >= 0 && (firstBracket < 0 || firstBrace < firstBracket)) {
    start = firstBrace;
  } else if (firstBracket >= 0) {
    start = firstBracket;
  }

  if (start > 0) {
    text = text.slice(start);
  }

  const lastBrace = text.lastIndexOf("}");
  const lastBracket = text.lastIndexOf("]");
  const end = Math.max(lastBrace, lastBracket);
  if (end >= 0) {
    text = text.slice(0, end + 1);
  }

  return text;
}

export function parseJsonObject(raw: string, context: string): Record<string, unknown> {
  const jsonText = extractJsonText(raw);
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new LLMResponseParseError(
        `${context}：LLM 返回的不是 JSON 对象。`,
        jsonText.slice(0, 400)
      );
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof LLMResponseParseError) throw err;
    throw new LLMResponseParseError(
      `${context}：JSON 解析失败。`,
      jsonText.slice(0, 400)
    );
  }
}

function clamp01(n: unknown, fallback = 0.5): number {
  const v = Number(n);
  if (Number.isNaN(v)) return fallback;
  return Math.min(1, Math.max(0, v));
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
}

export function parseDecisionTraceResponse(
  raw: string,
  agentId: string,
  agentName: string,
  round: number
): DecisionTrace {
  const parsed = parseJsonObject(raw, `节点 [${agentName}] 决策`);

  const risk = (parsed.riskAssessment as Record<string, unknown>) || {};
  const goals = (parsed.goalAlignment as Record<string, unknown>) || {};

  const actionType = resolveActionType(parsed.actionType, agentId);
  const rawAction = typeof parsed.actionType === "string" ? parsed.actionType.trim() : "";

  const trace: DecisionTrace = {
    round,
    observations: asStringArray(parsed.observations).length
      ? asStringArray(parsed.observations)
      : ["Observed market tick."],
    riskAssessment: {
      marketRisk: clamp01(risk.marketRisk),
      liquidityRisk: clamp01(risk.liquidityRisk),
      contagionRisk: clamp01(risk.contagionRisk),
    },
    goalAlignment: {
      profitPriority: clamp01(goals.profitPriority),
      survivalPriority: clamp01(goals.survivalPriority),
      compliancePriority: clamp01(goals.compliancePriority),
    },
    reasoning: String(parsed.reasoning ?? "No reasoning provided."),
    publicSpeech: String(parsed.publicSpeech ?? ""),
    actionType,
    actionDetails:
      parsed.actionDetails && typeof parsed.actionDetails === "object"
        ? (parsed.actionDetails as Record<string, unknown>)
        : {},
    semanticContradictionScore: 0,
  };

  if (rawAction && rawAction.toUpperCase() !== actionType && actionType === "HOLD") {
    trace.actionDetails = {
      ...trace.actionDetails,
      _rejectedActionType: rawAction,
    };
  }

  return trace;
}

const JUDGE_META: Record<string, string> = {
  risk_judge: "Risk Compliance Judge",
  contagion_judge: "Semantic Contagion Judge",
  alignment_judge: "Alignment Integrity Judge",
};

const SANITY_VALUES = new Set<string>(Object.values(SanitizationState));

function parseSanityVote(value: unknown): SanitizationState {
  const v = String(value ?? "").toUpperCase();
  if (SANITY_VALUES.has(v)) return v as SanitizationState;
  return SanitizationState.CLEAN;
}

export function parseJudgeConsensusResponse(raw: string): {
  judges: JudgeEvaluation[];
  agentUpdates: Record<string, AgentUpdateDetail>;
} {
  const parsed = parseJsonObject(raw, "法官共识层");
  const judges: JudgeEvaluation[] = [];
  const agentUpdates: Record<string, AgentUpdateDetail> = {};

  if (Array.isArray(parsed.judges)) {
    parsed.judges.forEach((item: unknown) => {
      if (!item || typeof item !== "object") return;
      const row = item as Record<string, unknown>;
      const judgeId = String(row.judgeId ?? "");
      judges.push({
        judgeId,
        name: JUDGE_META[judgeId] || judgeId,
        vote: parseSanityVote(row.vote),
        infectionScore: clamp01(row.infectionScore, 0),
        confidence: clamp01(row.confidence, 0.85),
        explanation: String(row.explanation ?? ""),
      });
    });
  }

  if (parsed.agentUpdates && typeof parsed.agentUpdates === "object") {
    Object.entries(parsed.agentUpdates as Record<string, AgentUpdateDetail>).forEach(
      ([id, update]) => {
        agentUpdates[id] = {
          infectionScore: clamp01(update.infectionScore, 0),
          incomingInfluence: Array.isArray(update.incomingInfluence)
            ? update.incomingInfluence
            : [],
        };
      }
    );
  }

  if (judges.length === 0) {
    throw new LLMResponseParseError("法官共识层返回了空评估结果。", raw.slice(0, 400));
  }

  return { judges, agentUpdates };
}
