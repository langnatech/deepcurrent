import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { getGameRules } from "../../content/game-rules";
import { useWorkspace } from "../../context/WorkspaceContext";

export function GameRulesGuide() {
  const { lang } = useWorkspace();
  const rules = getGameRules(lang);
  const [expanded, setExpanded] = useState(true);
  const [openSection, setOpenSection] = useState<string>("objective");

  const toggleSection = (id: string) => {
    setOpenSection((prev) => (prev === id ? "" : id));
  };

  return (
    <section
      className="mb-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
      id="game-rules-guide"
      aria-label={rules.title}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-slate-50 to-indigo-50/40 border-b border-slate-100 text-left hover:bg-indigo-50/30 transition-colors cursor-pointer"
        id="game-rules-toggle"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-650 flex items-center justify-center shrink-0">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-slate-800 tracking-tight">{rules.title}</h2>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-2 sm:line-clamp-1">
              {rules.subtitle}
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-5 py-4 space-y-2">
          <p className="text-[10px] text-slate-400 font-mono mb-3 flex items-center gap-1.5">
            <ExternalLink className="h-3 w-3" />
            {lang === "zh"
              ? "Agent 可读：GET /api/game-rules?lang=zh"
              : "For agents: GET /api/game-rules?lang=en"}
          </p>

          {rules.sections.map((section) => {
            const isOpen = openSection === section.id;
            return (
              <div
                key={section.id}
                className="border border-slate-100 rounded-lg overflow-hidden"
                id={`game-rules-section-${section.id}`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50/80 hover:bg-slate-100/80 text-left transition-colors cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    {section.title}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 py-3 space-y-2 bg-white">
                    {section.paragraphs?.map((p, i) => (
                      <p key={i} className="text-xs text-slate-600 leading-relaxed font-medium">
                        {p}
                      </p>
                    ))}
                    {section.bullets && (
                      <ul className="list-disc list-outside ml-4 space-y-1.5">
                        {section.bullets.map((b, i) => (
                          <li key={i} className="text-xs text-slate-600 leading-relaxed font-medium pl-0.5">
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
