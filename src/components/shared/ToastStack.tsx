import { X } from "lucide-react";
import type { ToastMessage } from "../../hooks/useToast";

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md" id="toast-stack">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-2 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium animate-fade-in ${
            toast.variant === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : toast.variant === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-slate-800 border-slate-700 text-white"
          }`}
        >
          <span className="flex-1 whitespace-pre-wrap">{toast.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
