import { Activity } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { buildDivergencePoints } from "../../lib/divergence";

export function DivergenceChart() {
  const { replayRounds, replaySnapshots, pinnedAgentA, pinnedAgentB, activeSimState } =
    useWorkspace();

  if (!activeSimState) return null;

  const { agents, round } = activeSimState;
  const points = buildDivergencePoints(
    replayRounds,
    replaySnapshots,
    pinnedAgentA,
    pinnedAgentB,
    agents,
    round
  );

  if (points.length <= 1) {
    return (
      <div className="h-28 flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50 p-4 text-center">
        <Activity className="h-5 w-5 text-indigo-405 mb-1 animate-pulse" />
        <span className="text-[10px] font-semibold leading-normal">
          Divergence Sparkline pending.
          <br />
          Step rounds to update real-time divergence paths.
        </span>
      </div>
    );
  }

  const maxVal = Math.max(...points.map((p) => p.val), 20);
  const valRange = maxVal > 0 ? maxVal : 1;
  const width = 450;
  const height = 110;

  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * (width - 20) + 10;
    const y = height - (p.val / valRange) * (height - 20) - 10;
    return { x, y, round: p.round, val: p.val };
  });

  const pathString = coords.map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");

  return (
    <div
      className="bg-slate-50 border border-slate-150 p-3 rounded-xl mt-3 relative overflow-hidden"
      id="divergence-sparkline-box"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.01)_0%,rgba(255,255,255,0.9)_100%)] z-0" />
      <div className="relative z-10 flex flex-col">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[9px] font-sans font-bold text-slate-400 uppercase tracking-wide">
            Historical Divergence Trail
          </span>
          <span className="text-[9px] font-mono font-bold text-indigo-650 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5">
            Max Gap: {maxVal.toFixed(0)}%
          </span>
        </div>
        <svg className="w-full h-24" viewBox="0 0 450 110" id="divergence-sparkline-svg">
          <defs>
            <linearGradient id="divGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="20" x2="450" y2="20" stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1="0" y1="55" x2="450" y2="55" stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1="0" y1="90" x2="450" y2="90" stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="0.5" />
          <path
            d={`${pathString} L ${coords[coords.length - 1].x} 100 L ${coords[0].x} 100 Z`}
            fill="url(#divGrad)"
          />
          <path
            d={pathString}
            stroke="#6366f1"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {coords.map((c, i) => (
            <g key={i}>
              <circle
                cx={c.x}
                cy={c.y}
                r="3.5"
                fill="#ffffff"
                stroke="#6366f1"
                strokeWidth="2"
                className="hover:scale-130 cursor-pointer transition-all duration-150"
              />
              {(i === coords.length - 1 || points.length <= 8) && (
                <text
                  x={c.x}
                  y={c.y - 10}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                  fill="#4f46e5"
                >
                  R{c.round}:{c.val.toFixed(0)}%
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
