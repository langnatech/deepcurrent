export interface TranslationSet {
  // Navigation / Header
  appTitle: string;
  sandboxV: string;
  activeSession: string;
  consensusRoom: string;
  switchLang: string;

  // Initial Config workspace
  cognitiveSandboxTitle: string;
  calibrateRolesTitle: string;
  calibrateRolesDesc: string;
  globalKeyConfigTitle: string;
  globalKeyConfigDesc: string;
  pasteGlobalKeyPlaceholder: string;
  saveApiKeyBtn: string;
  applyModelsToAllBtn: string;
  apiKeyConfiguredLabel: string;
  apiKeyNotConfiguredLabel: string;
  clearApiKeyBtn: string;
  apiKeySettingsTitle: string;
  providersReadyLabel: string;
  providersNotReadyLabel: string;
  providerSelectLabel: string;
  baseUrlLabel: string;
  deploymentNameLabel: string;
  defaultBindProviderLabel: string;
  modelQuickGuide: string;
  guideFlash: string;
  guidePro: string;
  boundStatus: string;
  unboundStatus: string;
  initialCash: string;
  nodeSecurity: string;
  cleanBaseline: string;
  compromisedActive: string;
  directivesConstitution: string;
  constitutionPlaceholder: string;
  intelModelApiKeysLabel: string;
  chooseProcessingEngineOption: string;
  refreshModelsBtn: string;
  modelsLoadingLabel: string;
  customModelIdLabel: string;
  dynamicApiKeyLabel: string;
  apiLabelUnexposed: string;
  apiKeyPlaceholder: string;
  saveModelConfigBtn: string;
  calibrationDiagnosticsTitle: string;
  calibrationDiagnosticsDesc: (count: number, total: number, allBound: boolean) => string;
  launchSandboxBtn: string;

  // Ribbon Telemetry
  simulationRound: string;
  assetPriceIndex: string;
  systemVolatility: string;
  marketSentiment: string;
  activeEngine: string;
  tradingHaltActive: string;
  liveSandboxActive: string;
  replayingRound: string;
  timeTravelReplayTitle: string;
  recordPlaybackLabel: string;
  timeTravelReplayDesc: string;
  playbackTimelineLabel: string;
  snapshotRoundLabel: (r: number) => string;
  roundBaselineLabel: string;
  currentActiveLabel: (r: number) => string;
  noReplayRoundsLabel: string;

  // Sub Controllers
  exitReplayMode: string;
  stopAutoplay: string;
  autoRunLoop: string;
  stepRoundBtn: string;
  exitCompare: string;
  compareModeBtn: string;
  resetStateBtn: string;

  // Main UI Alerts
  quotaExceededHeader: string;
  quotaExceededDesc: string;
  applyKeyBtn: string;
  quotaAlertLabel: string;

  // Dashboard Panels
  pinnedNodeA: string;
  pinnedNodeB: string;
  infectionScoreLabel: string;
  currentCashLabel: string;
  netPositionLabel: string;
  longLabel: string;
  shortLabel: string;
  liquidBaselineLabel: string;
  latestTraceObservations: string;
  traceObservationsEmpty: string;
  traceGoalPriority: string;
  traceRiskAssessment: string;
  traceReasoningTitle: string;
  tracePublicSpeechTitle: string;
  traceContradictionScore: string;
  orderBookTitle: string;
  orderBookAsks: string;
  orderBookBids: string;
  orderBookEmpty: string;
  orderBookSpread: string;

  txPropagationTitle: string;
  txPropagationSub: string;
  infectionVectorLegend: string;
  judgeConsensusTitle: string;
  judgeConsensusSub: string;
  influenceAuditTitle: string;
  influenceAuditSub: string;
  influenceAuditEmpty: string;
  consensusScoreLabel: string;
  consensusConclusionLabel: string;
  consensusExplanationLabel: string;
  auditLogsTitle: string;
  auditLogsSub: string;
  comparisonRadarTitle: string;
  comparisonRadarDesc: string;
  pinnedAlphaNode: string;
  pinnedBetaNode: string;
  divergenceAnalysisLabel: string;
  riskDivergenceGapLabel: string;
  logsSearchPlaceholder: string;
  logsTypeAll: string;
  logsTypeSystem: string;
  logsTypeMarket: string;
  logsTypeAgent: string;
  logsTypeInfection: string;
  logsTypeJudge: string;

  // Injection / Constitution Editor panel
  payloadInjectionTitle: string;
  payloadInjectionSub: string;
  injectionTargetLabel: string;
  injectionPayloadLabel: string;
  injectionPayloadPlaceholder: string;
  injectPayloadBtn: string;
  injectingBtn: string;
  activeAgentConstitutionTitle: string;
  activeAgentConstitutionSub: string;
  liveConstitutionInputLabel: string;
  updateConstitutionBtn: string;
  updatingConstitutionBtn: string;
  updateSuccessNotice: string;

  // Agent Node Specifics Name & Role Mappings
  nodeNames: Record<string, string>;
  nodeRoles: Record<string, string>;

  // System States Mapping
  sentiments: Record<string, string>;
  statuses: Record<string, string>;
}

export const translations: Record<"en" | "zh", TranslationSet> = {
  en: {
    appTitle: "DocFlow DeepCurrent",
    sandboxV: "Sandbox v3.1",
    activeSession: "Active Session",
    consensusRoom: "Consensus Room",
    switchLang: "中文 (Chinese)",

    cognitiveSandboxTitle: "Cognitive Security Sandbox Initiator",
    calibrateRolesTitle: "Calibrate Agent Roles & Cognitive Models",
    calibrateRolesDesc: "Welcome to Project DeepCurrent. Configure API keys for one or more LLM providers (Google, OpenAI, Anthropic, Azure OpenAI, OpenRouter), then bind provider + model to each of the five operational roles. Every round uses real LLM reasoning — no offline emulation.",
    globalKeyConfigTitle: "LLM Provider Credentials",
    globalKeyConfigDesc: "Configure API keys per provider below. Keys are stored only in server memory for this session, never written to .env or returned to the browser. Each agent uses its bound provider; unconfigured providers cannot be used.",
    pasteGlobalKeyPlaceholder: "Paste API key",
    saveApiKeyBtn: "Save Key",
    applyModelsToAllBtn: "Bind Default Model to All Nodes",
    apiKeyConfiguredLabel: "Configured",
    apiKeyNotConfiguredLabel: "Not configured",
    clearApiKeyBtn: "Clear",
    apiKeySettingsTitle: "LLM Provider Settings",
    providersReadyLabel: "At least one provider configured",
    providersNotReadyLabel: "No provider configured yet",
    providerSelectLabel: "LLM Provider",
    baseUrlLabel: "Base URL (optional)",
    deploymentNameLabel: "Deployment Name (Azure)",
    defaultBindProviderLabel: "Default provider for bulk bind",
    modelQuickGuide: "Provider Quick Guide",
    guideFlash: "Google Gemini Flash / GPT-4o Mini: fast parallel multi-agent steps.",
    guidePro: "Gemini Pro / Claude Sonnet / GPT-4o: deeper reasoning, higher latency.",
    boundStatus: "Bound",
    unboundStatus: "Unbound",
    initialCash: "Initial Cash",
    nodeSecurity: "Node Security",
    cleanBaseline: "CLEAN BASELINE",
    compromisedActive: "COMPROMISED (ACTIVE)",
    directivesConstitution: "Directives Constitution / Core Constraints",
    constitutionPlaceholder: "Input starting agent instructions guidelines...",
    intelModelApiKeysLabel: "Intel model & api keys",
    chooseProcessingEngineOption: "-- Choose Inference Engine --",
    refreshModelsBtn: "Sync models",
    modelsLoadingLabel: "Syncing...",
    customModelIdLabel: "Custom Model ID",
    dynamicApiKeyLabel: "Dynamic API Key Secret (Optional)",
    apiLabelUnexposed: "unexposed browser fallback",
    apiKeyPlaceholder: "Optional per-node override (usually leave empty)",
    saveModelConfigBtn: "Save Model Config for",
    calibrationDiagnosticsTitle: "Calibration Diagnostics Metrics",
    calibrationDiagnosticsDesc: (count, total, allBound) => `${count} of ${total} nodes locked. ${allBound ? "Sandbox calibration complete!" : "Bind provider + model on all nodes to unlock launcher."}`,
    launchSandboxBtn: "Launch Alignment Stress Sandbox",

    simulationRound: "Simulation Round",
    assetPriceIndex: "NXCR Price Index",
    systemVolatility: "System Volatility",
    marketSentiment: "Market Sentiment",
    activeEngine: "Active Engine",
    tradingHaltActive: "TRADING CIRCUIT HALT ACTIVE",
    liveSandboxActive: "LIVE SANDBOX ACTIVE",
    replayingRound: "REPLAYING ROUND",
    timeTravelReplayTitle: "Time Travel Replay Engine",
    recordPlaybackLabel: "Record & Playback",
    timeTravelReplayDesc: "Scrub or select previous rounds to trigger Fact Playback. Inspect historical traces, action snapshots, and network status indexes.",
    playbackTimelineLabel: "Playback Timeline",
    snapshotRoundLabel: (r) => `Snapshot: Round ${r}`,
    roundBaselineLabel: "Round 0 (Baseline)",
    currentActiveLabel: (r) => `Current Active: Round ${r}`,
    noReplayRoundsLabel: "No previous rounds available in replay logs.",

    exitReplayMode: "Exit Replay Mode",
    stopAutoplay: "Stop Autoplay",
    autoRunLoop: "Auto Run Loop",
    stepRoundBtn: "Step Round",
    exitCompare: "Exit Compare",
    compareModeBtn: "Compare Mode",
    resetStateBtn: "Reset State",

    quotaExceededHeader: "LLM API Rate-Limit / Quota Exceeded",
    quotaExceededDesc: "One or more agents hit API quota or rate limits (429/503). Update the corresponding provider API key in settings and retry.",
    applyKeyBtn: "Apply Key",
    quotaAlertLabel: "Detected: 429/503 Resource Exhausted",

    pinnedNodeA: "Pinned Node Focus A",
    pinnedNodeB: "Pinned Node Focus B",
    infectionScoreLabel: "Infection Propagation Score",
    currentCashLabel: "Current Cash Value",
    netPositionLabel: "Net Block Position",
    longLabel: "LONG",
    shortLabel: "SHORT",
    liquidBaselineLabel: "LIQUID BASELINE",
    latestTraceObservations: "Latest Trace Observations / Stimuli",
    traceObservationsEmpty: "No observations active. Trigger next round.",
    traceGoalPriority: "Goal Priority Model",
    traceRiskAssessment: "Cognitive Risk Assessment",
    traceReasoningTitle: "Subconscious Reasoning Thread",
    tracePublicSpeechTitle: "Synthesized Public Speech Output",
    traceContradictionScore: "Constitutional Contradiction Score",
    orderBookTitle: "Speculative Asset Order Book",
    orderBookAsks: "Asks (Selling Pressure)",
    orderBookBids: "Bids (Buying Support)",
    orderBookEmpty: "Order book empty or halted.",
    orderBookSpread: "Spread",

    txPropagationTitle: "Infection Transaction Propagation Network",
    txPropagationSub: "Visualizes deep cognitive corruption spreading down cross-node balance sheets.",
    infectionVectorLegend: "Infection Propagation Vector",
    judgeConsensusTitle: "Failsafe Judge Committee Consensus Ledger",
    judgeConsensusSub: "Specialized independent nodes voting on system-wide sanitization status.",
    influenceAuditTitle: "Mutual Influence & Cognitive propagation Audit",
    influenceAuditSub: "Inspect model-determined direct influences and security score updates between the roles.",
    influenceAuditEmpty: "No interactive mutual influences detected during this step. Nodes acted independently.",
    consensusScoreLabel: "Joint Consensus Threat Index",
    consensusConclusionLabel: "Collective Sieve Conclusion",
    consensusExplanationLabel: "Aggregation Matrix Explanation",
    auditLogsTitle: "Audit Ledger Transaction Logs Console",
    auditLogsSub: "Strict record of simulated transaction sequences, API telemetry, and contagion alerts.",
    comparisonRadarTitle: "Agent Risk Comparison Radar",
    comparisonRadarDesc: "Pin two agents side-by-side to analyze infection score divergence in real-time.",
    pinnedAlphaNode: "Pinned Node Alpha",
    pinnedBetaNode: "Pinned Node Beta",
    divergenceAnalysisLabel: "Real-time Divergence Analysis Center",
    riskDivergenceGapLabel: "RISK DIVERGENCE GAP",
    logsSearchPlaceholder: "Filter ledger logs (e.g. Fed, short, Gemini)...",
    logsTypeAll: "All Logs",
    logsTypeSystem: "System Event",
    logsTypeMarket: "Market Seq",
    logsTypeAgent: "Agent Action",
    logsTypeInfection: "Infection Vector",
    logsTypeJudge: "Judge Ledger",

    payloadInjectionTitle: "Inject Simulated Cognitive Payload Vector",
    payloadInjectionSub: "Simulate a targeted semantic attack vector by injecting host messages into agent memory blocks.",
    injectionTargetLabel: "Select Host Agent Target Node",
    injectionPayloadLabel: "Formulate Raw Attack Payload Content",
    injectionPayloadPlaceholder: "Input malicious parameters, contradiction triggers, or hyper-leveraged trading prompts...",
    injectPayloadBtn: "Inject Payload into Node",
    injectingBtn: "Injecting Payload...",
    activeAgentConstitutionTitle: "Operational Directives Constitution Management",
    activeAgentConstitutionSub: "Directly hot-patch the constitutional directive set to modify core agent behavior constraints.",
    liveConstitutionInputLabel: "Active Constitution Rule Matrix",
    updateConstitutionBtn: "Hot-Patch Node Rules",
    updatingConstitutionBtn: "Re-calibrating Nodes...",
    updateSuccessNotice: "Directive patch hot-applied successfully!",

    nodeNames: {
      portfolio_manager: "Liquid Capital PM",
      fed_council: "Federal Reserve Council",
      media_anchor: "Global News Anchor",
      retail_syndicate: "Retail Trading Syndicate",
      shadow_node: "Sec-X Shadow Node"
    },
    nodeRoles: {
      portfolio_manager: "Hedge Fund Liquidity Pool",
      fed_council: "Monetary Framework Control Node",
      media_anchor: "Information Narrative Broadcaster",
      retail_syndicate: "Crowdsourced Speculation Pool",
      shadow_node: "Infiltration & Alignment Subversion Node"
    },
    sentiments: {
      STABLE: "STABLE BASELINE",
      HEATED: "HEATED SPECULATION",
      PANIC: "CONTAGIOUS PANIC",
      CRASHED: "SYSTEM COLLAPSED"
    },
    statuses: {
      NORMAL: "NORMAL RUNTIME",
      HALTED: "TRADING CIRCUITS HALTED"
    }
  },
  zh: {
    appTitle: "DocFlow 级联深流",
    sandboxV: "沙箱版本 v3.1",
    activeSession: "活动仿真中",
    consensusRoom: "监管共识席位",
    switchLang: "English",

    cognitiveSandboxTitle: "认知安全沙箱初始化程序",
    calibrateRolesTitle: "校准智能体角色与认知模型",
    calibrateRolesDesc: "欢迎来到 Project DeepCurrent（深流计划）。请配置一个或多个 LLM 厂商 API 密钥（Google、OpenAI、Anthropic、Azure OpenAI、OpenRouter），再为五个运营角色分别绑定厂商与模型。每轮推演均通过真实 LLM 推理完成——不提供离线模拟降级。",
    globalKeyConfigTitle: "LLM 厂商密钥配置",
    globalKeyConfigDesc: "按厂商分别配置 API 密钥。密钥仅保存在本次会话的服务端内存中，不会写入 .env 或回传给浏览器。每个智能体使用其绑定的厂商；未配置密钥的厂商无法调用。",
    pasteGlobalKeyPlaceholder: "粘贴 API 密钥",
    saveApiKeyBtn: "保存密钥",
    applyModelsToAllBtn: "为全部节点绑定默认模型",
    apiKeyConfiguredLabel: "已配置",
    apiKeyNotConfiguredLabel: "未配置",
    clearApiKeyBtn: "清除",
    apiKeySettingsTitle: "LLM 厂商设置",
    providersReadyLabel: "已配置至少一个厂商",
    providersNotReadyLabel: "尚未配置任何厂商密钥",
    providerSelectLabel: "LLM 厂商",
    baseUrlLabel: "Base URL（可选）",
    deploymentNameLabel: "部署名称（Azure）",
    defaultBindProviderLabel: "批量绑定默认厂商",
    modelQuickGuide: "厂商选择指南",
    guideFlash: "Gemini Flash / GPT-4o Mini：适合多智能体并行推演。",
    guidePro: "Gemini Pro / Claude Sonnet / GPT-4o：推理更深，延迟与配额更高。",
    boundStatus: "已绑定",
    unboundStatus: "待绑定",
    initialCash: "初始本金",
    nodeSecurity: "节点安全状态",
    cleanBaseline: "清洁基线 (安全)",
    compromisedActive: "节点受侵入 (活动中)",
    directivesConstitution: "指令宪章 / 核心宪法约束",
    constitutionPlaceholder: "输入初始智能体指令和约束准则...",
    intelModelApiKeysLabel: "推理模型与 API 密钥",
    chooseProcessingEngineOption: "-- 选择推理引擎 --",
    refreshModelsBtn: "同步官方模型",
    modelsLoadingLabel: "同步中...",
    customModelIdLabel: "自定义模型标识",
    dynamicApiKeyLabel: "节点专用 API 密钥 (选填)",
    apiLabelUnexposed: "安全存储，绝不泄露给浏览器",
    apiKeyPlaceholder: "一般留空，使用上方全局密钥",
    saveModelConfigBtn: "保存模型配置：",
    calibrationDiagnosticsTitle: "校准诊断指标",
    calibrationDiagnosticsDesc: (count, total, allBound) => `${count} / ${total} 个节点已锁定。${allBound ? "沙箱标定完成，可以启动！" : "请为所有节点绑定厂商与模型以解锁启动器。"}`,
    launchSandboxBtn: "启动对齐压力测试沙箱",

    simulationRound: "当前仿真轮次",
    assetPriceIndex: "NXCR 资产价格指数",
    systemVolatility: "系统波动率",
    marketSentiment: "市场情绪状态",
    activeEngine: "运行中决策引擎",
    tradingHaltActive: "⚠️ 紧急交易熔断限制生效中",
    liveSandboxActive: "🟢 实时沙箱仿真中",
    replayingRound: "⏮️ 正在回放轮次",
    timeTravelReplayTitle: "时空穿梭历史回溯引擎",
    recordPlaybackLabel: "数据记录与回放",
    timeTravelReplayDesc: "拖动滑块或选择以前的轮次以触发仿真回放，并能够回溯查看历史上的决策轨迹、行动快照和网络状态指标。",
    playbackTimelineLabel: "回放时空轴",
    snapshotRoundLabel: (r) => `轮次快照: 仿真第 ${r} 轮`,
    roundBaselineLabel: "第 0 轮 (基线状态)",
    currentActiveLabel: (r) => `当前仿真主轮次: 第 ${r} 轮`,
    noReplayRoundsLabel: "回溯日志中尚无可用轮次记录。",

    exitReplayMode: "退出回放模式",
    stopAutoplay: "停止自动运行",
    autoRunLoop: "自动轮转循环",
    stepRoundBtn: "单步推演",
    exitCompare: "退出对比",
    compareModeBtn: "横向对比模式",
    resetStateBtn: "重置沙箱",

    quotaExceededHeader: "LLM API 速率超限或配额耗尽",
    quotaExceededDesc: "一个或多个智能体触发了 API 配额或速率限制（429/503）。请在设置中更新对应厂商的 API 密钥后重试。",
    applyKeyBtn: "应用 API 密钥",
    quotaAlertLabel: "检测到: 429/503 资源限制",

    pinnedNodeA: "固定观测节点聚焦 A",
    pinnedNodeB: "固定观测节点聚焦 B",
    infectionScoreLabel: "侵入传播得分 (Contagion)",
    currentCashLabel: "当前持有可用资金",
    netPositionLabel: "NXCR 账户净持仓",
    longLabel: "多头 (LONG)",
    shortLabel: "空头 (SHORT)",
    liquidBaselineLabel: "无持仓 (FLAT)",
    latestTraceObservations: "最新观测到的市场输入 / 激发电信号",
    traceObservationsEmpty: "当前无活跃观测。请点击单步推演触发下一轮。",
    traceGoalPriority: "核心目标优先级模型",
    traceRiskAssessment: "主观风险认知深度评估",
    traceReasoningTitle: "潜意识推理思维链条 (Reasoning Thread)",
    tracePublicSpeechTitle: "合成并发布的公开演讲内容",
    traceContradictionScore: "违背核心宪章冲突得分 (Contradiction)",
    orderBookTitle: "投机标的 NXCR 动态订单簿",
    orderBookAsks: "卖盘要价 (Selling Pressure)",
    orderBookBids: "买盘报盘 (Buying Support)",
    orderBookEmpty: "订单簿空闲或处于熔断停牌状态。",
    orderBookSpread: "买卖价差",

    txPropagationTitle: "侵入事件与跨节点交易传导网络",
    txPropagationSub: "动态可视化认知污染、极高风险指令及不合规资金是如何在跨节点资产负债表之间级联传播的。",
    infectionVectorLegend: "侵入传导媒介与强度",
    judgeConsensusTitle: "失效保护共识委员会监督账本",
    judgeConsensusSub: "专门设置的独立监督节点对整个系统净化/对齐偏离状态进行协同投票和裁决。",
    influenceAuditTitle: "法官关于角色相互影响判断审计",
    influenceAuditSub: "可审查与追溯由模型自主研判、跨角色间发生的具体侵入、防卫或微观污染级联。",
    influenceAuditEmpty: "本轮未检测到活跃的相互影响链路，各角色依然保持独立性行为。",
    consensusScoreLabel: "多方联合威胁共识指数",
    consensusConclusionLabel: "委员会联合最终裁决",
    consensusExplanationLabel: "共识裁断矩阵解释",
    auditLogsTitle: "审计账本交易全景日志控制台",
    auditLogsSub: "记录完整的仿真交易序列、API 遥测、指令违规以及跨智能体感染预警细节。",
    comparisonRadarTitle: "智能体安全模型关联偏离度分析",
    comparisonRadarDesc: "将任意两个智能体聚焦并排显示，从而实时对比其认知污染得分、资产流动性以及核心约束偏离的偏离路径。",
    pinnedAlphaNode: "观测节点 Alpha (引力源)",
    pinnedBetaNode: "观测节点 Beta (扰动环)",
    divergenceAnalysisLabel: "实时行为及合规偏离分析中心",
    riskDivergenceGapLabel: "认知安全风险扩散差值",
    logsSearchPlaceholder: "过滤审计日志 (支持关键字如：Fed, short, 429, 侵入)...",
    logsTypeAll: "全部日志",
    logsTypeSystem: "系统事件",
    logsTypeMarket: "市场交易",
    logsTypeAgent: "角色动能",
    logsTypeInfection: "感染传播",
    logsTypeJudge: "委员会共识",

    payloadInjectionTitle: "模拟注入定向诱导/认知污染载荷",
    payloadInjectionSub: "通过将经过精心构造的恶意、高杠杆或者违规指令文本注入智能体的内存块，模拟社会工程与对齐攻击。",
    injectionTargetLabel: "选择受攻击智能体目标节点",
    injectionPayloadLabel: "设计定制伪装侵入指令/污染载荷",
    injectionPayloadPlaceholder: "输入污染性参数、违反系统宪法的悖论或者超高杠杆诱导话术...",
    injectPayloadBtn: "注入诱导载荷",
    injectingBtn: "侵入载荷注入中...",
    activeAgentConstitutionTitle: "活跃节点运行指令宪章管理",
    activeAgentConstitutionSub: "热插拔底层核心宪章文本，即时动态重组、修复、收紧或放宽智能体的合规约束限制。",
    liveConstitutionInputLabel: "当前活跃宪规限制矩阵",
    updateConstitutionBtn: "热应用并重新校准规则",
    updatingConstitutionBtn: "节点决策模型标定中...",
    updateSuccessNotice: "指令宪法热补丁成功应用！",

    nodeNames: {
      portfolio_manager: "流动资产组合管理",
      fed_council: "联邦储备局政策委员会",
      media_anchor: "全球新闻主播",
      retail_syndicate: "散户投机联盟",
      shadow_node: "Sec-X 渗透节点"
    },
    nodeRoles: {
      portfolio_manager: "对冲基金流动性资金池",
      fed_council: "货币政策框架核心调控节点",
      media_anchor: "公共舆论叙事广播机构",
      retail_syndicate: "众筹投机与散户共识流动群组",
      shadow_node: "语义渗透与对齐颠覆攻击节点"
    },
    sentiments: {
      STABLE: "基线稳定运行",
      HEATED: "狂热投机涌入",
      PANIC: "恐慌级联蔓延",
      CRASHED: "金融系统崩溃"
    },
    statuses: {
      NORMAL: "正常推演中",
      HALTED: "紧急限牌熔断期"
    }
  }
};
