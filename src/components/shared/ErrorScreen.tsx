import { AlertTriangle } from "lucide-react";

export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      className="min-h-screen bg-slate-50 text-rose-600 flex flex-col items-center justify-center p-6 font-sans border-t-4 border-rose-500"
      id="error-fallback"
    >
      <AlertTriangle className="h-12 w-12 mb-4 text-rose-500" />
      <p className="text-lg font-bold">CRITICAL ERROR: Sandboxed State not found.</p>
      <button
        onClick={onRetry}
        className="mt-4 px-5 py-2.5 bg-rose-600 text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-rose-700 shadow-sm cursor-pointer transition-all"
      >
        Retry Handshake
      </button>
    </div>
  );
}
