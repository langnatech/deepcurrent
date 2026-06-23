import { WorkspaceProvider } from "./context/WorkspaceContext";
import { DeepCurrentShell } from "./pages/DeepCurrentShell";

export default function App() {
  return (
    <WorkspaceProvider>
      <DeepCurrentShell />
    </WorkspaceProvider>
  );
}
