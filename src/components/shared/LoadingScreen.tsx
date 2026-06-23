import { Activity } from "lucide-react";

export function LoadingScreen() {
  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6 font-sans"
      id="loading-fallback"
    >
      <Activity className="h-10 w-10 text-indigo-600 animate-spin mb-4" />
      <h3 className="text-xl font-bold tracking-tight text-slate-800">PROJECT DEEP_CURRENT</h3>
      <p className="text-xs font-mono text-slate-500 mt-2">Connecting cognitive security sandbox...</p>
    </div>
  );
}
