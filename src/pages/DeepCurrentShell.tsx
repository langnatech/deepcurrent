import { useWorkspace } from "../context/WorkspaceContext";
import { ToastStack } from "../components/shared/ToastStack";
import { LoadingScreen } from "../components/shared/LoadingScreen";
import { ErrorScreen } from "../components/shared/ErrorScreen";
import { AppHeader } from "../components/layout/AppHeader";
import { AuditLog } from "../components/dashboard/AuditLog";
import { SetupPage } from "./SetupPage";
import { SandboxPage } from "./SandboxPage";

export function DeepCurrentShell() {
  const { loading, simState, activeSimState, fetchState, toasts, dismissToast } = useWorkspace();

  if (loading && !simState) {
    return <LoadingScreen />;
  }

  if (!activeSimState) {
    return <ErrorScreen onRetry={fetchState} />;
  }

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white"
      id="deepcurrent-root-workspace"
    >
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <AppHeader />
      {activeSimState.gameStarted ? <SandboxPage /> : <SetupPage />}
      <AuditLog />
    </div>
  );
}
