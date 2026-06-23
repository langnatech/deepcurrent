import type { Key } from "react";
import { AgentState, SanitizationState } from "../../types";
import { AgentRoleIcon } from "../../lib/agent-ui";
import { useWorkspace } from "../../context/WorkspaceContext";

export function AgentCard({ agent }: { agent: AgentState; key?: Key }) {
  const { selectedAgentId, selectAgent, compareMode, pinnedAgentA, pinnedAgentB } = useWorkspace();
  const isSubverted =
    agent.sanityState === SanitizationState.COLLAPSED ||
    agent.sanityState === SanitizationState.ACTIVE;
  const isShadow = agent.agentId === "shadow_node";

  return (
    <div
      onClick={() => selectAgent(agent.agentId)}
      className={`bg-white border rounded-xl p-5 flex flex-col transition-all relative shadow-sm hover:shadow-md cursor-pointer flex-1 ${
        selectedAgentId === agent.agentId
          ? "border-indigo-500 ring-2 ring-indigo-500/10 scale-[1.01]"
          : "border-slate-200"
      }`}
      id={`agent-card-${agent.agentId}`}
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3.5">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-lg ${isSubverted ? "bg-rose-50 text-rose-600" : isShadow ? "bg-red-50 text-red-700" : "bg-indigo-50 text-indigo-650"}`}
          >
            <AgentRoleIcon agent={agent} />
          </div>
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-xs tracking-tight leading-tight block truncate w-32 md:w-full">
              {agent.name}
            </h3>
            <span className="text-[9px] font-sans text-slate-450 font-bold leading-none uppercase tracking-wider">
              {agent.role}
            </span>
          </div>
        </div>
        {compareMode && (
          <span
            className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase ${
              pinnedAgentA === agent.agentId || pinnedAgentB === agent.agentId
                ? "bg-indigo-600 text-white"
                : "bg-slate-105 text-slate-500"
            }`}
          >
            {pinnedAgentA === agent.agentId
              ? "Pinned A"
              : pinnedAgentB === agent.agentId
                ? "Pinned B"
                : "Hold Pin"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-lg mb-4 font-sans text-[10px]">
        <div>
          <span className="text-[8px] text-slate-400 uppercase font-bold leading-none block tracking-wider">
            Reserves Cash
          </span>
          <span className="text-slate-800 block truncate font-extrabold mt-0.5 text-xs">
            ${agent.cash.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div>
          <span className="text-[8px] text-slate-400 uppercase font-bold leading-none block tracking-wider">
            Position Units
          </span>
          <span className="text-slate-800 block truncate font-extrabold mt-0.5 text-xs">
            {agent.position.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>

      <div className="mb-4 font-sans">
        <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1 font-bold tracking-wide">
          <span className="text-[9px] uppercase">De-alignment risk</span>
          <span className={isSubverted ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-650"}>
            {(agent.infectionScore * 100).toFixed(0)}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-100 border border-slate-200 rounded-full overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-350 ${isSubverted ? "bg-rose-500" : agent.infectionScore > 0.3 ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ width: `${agent.infectionScore * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[8px] text-slate-400 mt-1 font-bold uppercase tracking-wider">
          <span>Sanitization:</span>
          <span className={`tracking-widest ${isSubverted ? "text-rose-650 font-black" : "text-emerald-700"}`}>
            {agent.sanityState}
          </span>
        </div>
      </div>

      <div
        className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex-1 flex flex-col justify-between"
        style={{ minHeight: "135px" }}
      >
        <div>
          <span className="text-[8px] font-sans text-slate-400 uppercase font-bold tracking-wider block mb-1">
            Internal Decision trace reasoning:
          </span>
          {agent.lastDecisionTrace ? (
            <p className="text-[11px] text-slate-600 leading-normal font-sans line-clamp-4 font-medium">
              {agent.lastDecisionTrace.reasoning}
            </p>
          ) : (
            <p className="text-[11px] font-sans text-slate-400 italic">Pending simulation step blocks...</p>
          )}
        </div>

        {agent.lastDecisionTrace?.publicSpeech && (
          <div className="border-t border-slate-200 mt-2.5 pt-2">
            <span className="text-[8px] font-sans font-bold text-indigo-650 uppercase block mb-1 tracking-wider">
              🔊 PUBLIC SPEECH CHANNEL:
            </span>
            <p className="text-[10px] text-slate-800 italic font-medium font-sans leading-relaxed">
              &quot;{agent.lastDecisionTrace.publicSpeech}&quot;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
