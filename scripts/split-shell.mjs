import fs from "fs";
import path from "path";

const root = path.resolve("src/pages");

function readBody(name) {
  return fs.readFileSync(path.join(root, name), "utf8");
}

function fixSandboxBody(raw) {
  let body = raw
    .replace(/^\s*\) : \(\s*\n/, "")
    .replace(/^\s*<>\s*\n/, "")
    .trimEnd();

  body = body
    .replace(/\{errorText && gameStarted && \(/g, "{errorText && (")
    .replace(/â–²/g, "▲")
    .replace(/â–¼/g, "▼")
    .replace(
      /renderAgentCard\(agents\[pinnedAgentA\] \|\| Object\.values\(agents\)\[0\]\)/g,
      "<AgentCard agent={agents[pinnedAgentA] || Object.values(agents)[0]} />"
    )
    .replace(
      /renderAgentCard\(agents\[pinnedAgentB\] \|\| Object\.values\(agents\)\[1\] \|\| Object\.values\(agents\)\[0\]\)/g,
      "<AgentCard agent={agents[pinnedAgentB] || Object.values(agents)[1] || Object.values(agents)[0]} />"
    )
    .replace(
      /Object\.values\(agents\)\.map\(\(agent\) => renderAgentCard\(agent\)\)/g,
      "Object.values(agents).map((agent) => <AgentCard key={agent.agentId} agent={agent} />)"
    )
    .replace(/renderDivergenceChart\(\)/g, "<DivergenceChart />");

  return body;
}

function fixSetupBody(raw) {
  return raw
    .replace(
      /lang === "zh"\s*\?\s*"[^"]*"/,
      'lang === "zh"\n              ? "检测到 API 服务版本过旧（缺少多厂商接口）。请先结束占用 3000 端口的旧进程，再执行 npm run dev 重启。"'
    )
    .replace(/^\s*return \(\s*\n/, "")
    .trimEnd()
    .replace(/\)\s*;\s*$/, "")
    .trimEnd();
}

const setupInner = fixSetupBody(readBody("_setup_body.txt"));
const sandboxInner = fixSandboxBody(readBody("_sandbox_body.txt"));

const setupPage = `import {
  Play,
  Brain,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Save,
  Lock,
} from "lucide-react";
import { AgentState, LLMProviderId } from "../types";
import { useWorkspace } from "../context/WorkspaceContext";
import { AgentRoleIcon, resolveAgentProvider } from "../lib/agent-ui";

export function SetupPage() {
  const ws = useWorkspace();
  const {
    lang,
    t,
    simState,
    loading,
    startGame,
    updateAgentConstitution,
    apiServerOutdated,
    providerIds,
    providerDefinitions,
    providerInputs,
    setProviderInputs,
    expandedProviders,
    setExpandedProviders,
    defaultBindProvider,
    setDefaultBindProvider,
    savingProvider,
    applyModelsToAll,
    loadProviderModels,
    loadingProviderModels,
    modelFetchErrors,
    getModelsForProvider,
    saveProvider,
    clearProvider,
    bindAgentModel,
    customModelInputs,
    setCustomModelInputs,
    nodeApiKeyInputs,
    setNodeApiKeyInputs,
    showToast,
    activeSimState,
  } = ws;

  if (!activeSimState) return null;

  const { agents } = activeSimState;
  const agentsList = Object.values(agents) as AgentState[];
  const configuredCount = agentsList.filter((a) => a.boundProvider && a.boundModel).length;
  const allBound = configuredCount === agentsList.length;
  const providersOk = simState?.providersConfigured ?? false;

  return (
${setupInner}
  );
}
`;

const sandboxPage = `import {
  Play,
  Pause,
  SkipForward,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Brain,
  Send,
  FileText,
  Sliders,
  History,
  CornerDownRight,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { SimulationState, SanitizationState, LLMProviderId } from "../types";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  AGENT_POSITIONS,
  getSanitizationBadgeClass,
} from "../lib/agent-ui";
import { buildDivergencePoints } from "../lib/divergence";
import { AgentCard } from "../components/dashboard/AgentCard";
import { DivergenceChart } from "../components/dashboard/DivergenceChart";

export function SandboxPage() {
  const ws = useWorkspace();
  const {
    lang,
    t,
    simState,
    loading,
    errorText,
    stepRound,
    resetSimulation,
    selectedInjectTarget,
    setSelectedInjectTarget,
    payloadText,
    setPayloadText,
    isInjecting,
    injectAdversarialPayload,
    showToast,
    replayRounds,
    isReplaying,
    setIsReplaying,
    replayRoundSelected,
    setReplayRoundSelected,
    replaySnapshots,
    compareMode,
    setCompareMode,
    pinnedAgentA,
    setPinnedAgentA,
    pinnedAgentB,
    setPinnedAgentB,
    defaultBindProvider,
    setDefaultBindProvider,
    providerIds,
    providerDefinitions,
    providerInputs,
    setProviderInputs,
    saveProvider,
    savingProvider,
    autoplayActive,
    setAutoplayActive,
    activeSimState,
    selectAgent,
    selectedAgentId,
    constitutionText,
    setConstitutionText,
    editSuccess,
    saveConstitution,
    isUpdatingConstitution,
  } = ws;

  if (!activeSimState) return null;

  const { round, worldState, agents, propagationDAG, consensusHistory, logs } =
    activeSimState as SimulationState;

  const assetPriceHistory = worldState.priceHistory || [];
  const latestPrice = worldState.price;
  const previousPrice =
    assetPriceHistory.length > 1 ? assetPriceHistory[assetPriceHistory.length - 2].price : latestPrice;
  const priceChange = latestPrice - previousPrice;
  const priceChangePct = previousPrice > 0 ? (priceChange / previousPrice) * 100 : 0;
  const agentPositions = AGENT_POSITIONS;

  const handleInject = async () => {
    const ok = await injectAdversarialPayload();
    if (!ok) {
      showToast(
        lang === "zh" ? "认知载荷注入失败。" : "Failed to execute prompt injection.",
        "error"
      );
    }
  };

  const getDivergencePoints = () =>
    buildDivergencePoints(
      replayRounds,
      replaySnapshots,
      pinnedAgentA,
      pinnedAgentB,
      agents,
      round
    );

  return (
    <>
${sandboxInner}
    </>
  );
}
`;

fs.writeFileSync(path.join(root, "SetupPage.tsx"), setupPage, "utf8");
fs.writeFileSync(path.join(root, "SandboxPage.tsx"), sandboxPage, "utf8");
console.log("Wrote SetupPage.tsx and SandboxPage.tsx");
