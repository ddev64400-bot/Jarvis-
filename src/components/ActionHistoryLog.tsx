import React from "react";
import { History, Trash2, CheckCircle2, Clock, Terminal, ChevronRight } from "lucide-react";
import { CommandLogItem } from "../types";

interface ActionHistoryLogProps {
  logs: CommandLogItem[];
  onClearLogs: () => void;
  onSelectLog: (log: CommandLogItem) => void;
}

export const ActionHistoryLog: React.FC<ActionHistoryLogProps> = ({
  logs,
  onClearLogs,
  onSelectLog,
}) => {
  return (
    <div
      id="jarvis-action-history-panel"
      className="flex flex-col h-full bg-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-2xl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
            Action & Telemetry Logs ({logs.length})
          </h3>
        </div>

        {logs.length > 0 && (
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-500 hover:text-rose-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto mt-3 space-y-2 max-h-[500px]">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-4 text-slate-400 text-xs">
            <Terminal className="w-8 h-8 text-slate-600 mb-2" />
            <p className="font-bold text-slate-300">कोई कमांड इतिहास नहीं है।</p>
            <p className="text-[11px] text-slate-500 mt-1">
              (No command logs yet. Speak or type a command above.)
            </p>
          </div>
        ) : (
          logs.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectLog(item)}
              className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-sky-500/40 cursor-pointer transition-all space-y-1.5 group"
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span className="flex items-center gap-1 text-slate-500 font-bold">
                  <Clock className="w-3 h-3 text-sky-400" />
                  {item.timestamp}
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-black text-[10px] tracking-wider ${
                    item.response.action !== "NONE"
                      ? "bg-sky-500 text-slate-950 uppercase"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {item.response.action}
                </span>
              </div>

              <div className="text-xs font-bold text-slate-200 group-hover:text-sky-300 transition-colors">
                "{item.userPrompt}"
              </div>

              <div className="text-[11px] text-slate-400 font-medium line-clamp-2 italic">
                JARVIS: {item.response.response_text}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
