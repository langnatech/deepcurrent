import { useCallback, useState } from "react";

export interface ToastMessage {
  id: string;
  text: string;
  variant: "error" | "info" | "success";
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, variant: ToastMessage["variant"] = "error") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, text, variant }]);
    window.setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  return { toasts, showToast, dismiss };
}
