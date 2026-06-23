import { Terminal } from "lucide-react";
import { LogEntry } from "../../types";
import { getLogTypeBadgeClass } from "../../lib/agent-ui";
import { useWorkspace } from "../../context/WorkspaceContext";

export function AuditLog() {
  const { activeSimState, t, lang } = useWorkspace();
  if (!activeSimState) return null;

  const logs = activeSimState.logs;

  return (
    <footer className="p-6 transition-all" id="audit-logs-ledger-footer">
      <div
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col shadow-sm"
        style={{ maxHeight: "300px" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="font-sans font-bold tracking-tight text-slate-800 uppercase text-xs">
              {t.auditLogsTitle}
            </h2>
          </div>
          <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            {lang === "en" ? "Chronological Stack" : "时序堆栈"}
          </span>
        </div>

        <div
          className="flex-1 overflow-y-auto pr-2 flex flex-col gap-2 font-mono text-xs max-h-36 min-h-24 scrollbar-thin scrollbar-thumb-slate-200"
          id="scrollable-terminal-logs-stack"
        >
          {logs
            .slice()
            .reverse()
            .map((log: LogEntry) => {
              const badgeClass = getLogTypeBadgeClass(log.type);
              return (
                <div
                  key={log.id}
                  className="flex items-start md:items-center justify-between py-2 border-b border-slate-50 last:border-0 hover:bg-slate-50/40 rounded-lg px-2 transition-all gap-4"
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[8.5px] font-extrabold uppercase tracking-wide border ${badgeClass}`}
                    >
                      {log.type}
                    </span>
                    <span className="text-[10px] text-slate-400 select-all font-sans font-bold">
                      Round #{log.round}
                    </span>
                    <p className="text-slate-700 text-[11px] leading-snug break-words font-sans font-medium max-w-[280px] sm:max-w-md md:max-w-3xl lg:max-w-5xl">
                      {log.message}
                    </p>
                  </div>
                  <span className="text-[9.5px] text-slate-400 shrink-0 select-none font-sans font-bold">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              );
            })}
        </div>
      </div>
    </footer>
  );
}
