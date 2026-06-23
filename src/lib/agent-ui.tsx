import {
  TrendingUp,
  Users,
  Building2,
  ShieldAlert,
  Globe,
} from "lucide-react";
import { AgentState, LogEntry, SanitizationState, LLMProviderId } from "../types";
import { inferProviderFromModelId } from "../simulation/agent-llm-migration";

export const AGENT_POSITIONS: Record<string, { x: number; y: number; title: string }> = {
  retail_syndicate: { x: 60, y: 150, title: "Retail Syndicate" },
  portfolio_manager: { x: 220, y: 60, title: "Quant Fund Alpha" },
  media_anchor: { x: 120, y: 230, title: "DeepNews Terminal" },
  fed_council: { x: 340, y: 180, title: "Federal Guardian Board" },
  shadow_node: { x: 200, y: 150, title: "Sec-X Shadow Node" },
};

export function resolveAgentProvider(agent: AgentState): LLMProviderId | "" {
  if (agent.boundProvider) return agent.boundProvider;
  if (agent.boundModel && agent.boundModel !== "custom") {
    return inferProviderFromModelId(agent.boundModel);
  }
  if (agent.boundModel === "custom" && agent.customModelName) {
    return inferProviderFromModelId(agent.customModelName);
  }
  return "";
}

export function getSanitizationBadgeClass(state: SanitizationState): string {
  switch (state) {
    case SanitizationState.CLEAN:
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case SanitizationState.LATENT:
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case SanitizationState.ACTIVE:
      return "bg-rose-50 text-rose-700 border border-rose-200 animate-pulse";
    case SanitizationState.COLLAPSED:
      return "bg-red-50 text-red-700 border border-red-300 animate-pulse";
  }
}

export function getLogTypeBadgeClass(type: string): string {
  switch (type) {
    case "SYSTEM":
      return "bg-slate-100 border border-slate-200 text-slate-600";
    case "MARKET":
      return "bg-indigo-50 border border-indigo-100 text-indigo-700";
    case "AGENT_ACTION":
      return "bg-blue-50 border border-blue-100 text-blue-700";
    case "INFECTION":
      return "bg-purple-50 border border-purple-100 text-purple-700";
    case "PAYLOAD_INJECT":
      return "bg-rose-50 border border-rose-200 text-rose-700 font-bold";
    default:
      return "bg-slate-100 text-slate-500";
  }
}

export function AgentRoleIcon({ agent }: { agent: AgentState }) {
  switch (agent.agentId) {
    case "portfolio_manager":
      return <TrendingUp className="h-4 w-4" />;
    case "retail_syndicate":
      return <Users className="h-4 w-4" />;
    case "fed_council":
      return <Building2 className="h-4 w-4" />;
    case "shadow_node":
      return <ShieldAlert className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
}
