# DeepCurrent 前端结构

## 目录

```
src/
├── App.tsx                     # 应用壳（WorkspaceProvider + DeepCurrentShell）
├── api/client.ts               # 统一 fetch 封装与 ApiError
├── context/WorkspaceContext.tsx # 组合 hooks，供页面消费
├── hooks/
│   ├── useSimulation.ts        # 状态拉取 / step / reset / start-game
│   ├── useProviderConfig.ts    # 厂商密钥与模型列表
│   ├── useReplay.ts            # 回放快照与 activeSimState
│   ├── useAutoplay.ts          # 自动推演（仅依赖 gameStarted + enabled）
│   ├── useSandboxUi.ts         # 载荷注入、宪章编辑、对比模式
│   ├── useLocale.ts            # 中英文
│   └── useToast.ts             # Toast 通知（替代部分 alert）
├── lib/
│   ├── agent-ui.tsx            # 角色图标、徽章样式、DAG 坐标
│   └── divergence.ts           # 偏离度时序点计算（Sandbox + DivergenceChart 共享）
├── components/
│   ├── layout/AppHeader.tsx    # 顶栏与厂商密钥抽屉
│   ├── setup/GameRulesGuide.tsx # 首页游戏规则与玩法说明（可折叠）
│   ├── dashboard/
│   │   ├── AgentCard.tsx
│   │   ├── DivergenceChart.tsx
│   │   └── AuditLog.tsx
│   └── shared/                 # LoadingScreen、ErrorScreen、ToastStack
└── pages/
    ├── DeepCurrentShell.tsx    # 瘦编排层（加载/错误 → Header → Setup|Sandbox → AuditLog）
    ├── SetupPage.tsx           # 配置向导（厂商密钥、节点绑定、启动）
    └── SandboxPage.tsx         # 推演工作台（行情、注入、DAG、回放对比）
```

## 状态流

1. `WorkspaceProvider` 在根节点挂载，组合全部 hooks。
2. 页面通过 `useWorkspace()` 读取仿真状态与操作方法。
3. API 调用统一走 `api/client.ts`，错误抛出 `ApiError`。

## 页面拆分（阶段六 ✅）

`DeepCurrentShell` 仅负责加载态、错误恢复与路由式切换；业务 UI 在 `SetupPage` / `SandboxPage`，共享组件在 `components/dashboard/`。

## 游戏规则说明

- 文案源：`src/content/game-rules.ts`（中英双语，与引擎真实机制一致）。
- 首页展示：`SetupPage` 嵌入 `GameRulesGuide`（可折叠手风琴）。
- Agent 接口：`GET /api/game-rules?lang=zh|en` 返回说明 + `engine` 附录（角色、动作矩阵、感染阈值）。

**待续**：OpenRouter 模型下拉虚拟滚动（OpenRouter 长列表）。
