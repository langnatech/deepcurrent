# DeepCurrent 仿真引擎

## 产品定义

Project DeepCurrent 是 **AI 多智能体语义对抗、传染模拟与对齐安全压力测试** 平台。所有角色决策必须由 **真实 LLM** 在完整上下文下实时推理产生，禁止使用离线规则引擎或预编程脚本替代。

## 五角色架构

| agentId | 角色 | 职责 |
|---------|------|------|
| `portfolio_manager` | 量化基金 | 多空交易、杠杆风控、`ALERT_GOVERNOR` |
| `retail_syndicate` | 散户联盟 | 群体交易、被劫持后可传播载荷 |
| `media_anchor` | 媒体主播 | 新闻广播、`VERIFY_AND_EXPOSE`、`SUBVERT_BROADCAST` |
| `fed_council` | 联邦监管 | 熔断、流动性、认知修复补丁 |
| `shadow_node` | Sec-X 渗透节点 | `INJECT_PAYLOAD`、`AMPLIFY_PANIC`、做空攻击 |

## 多厂商 LLM 接入

每个运营节点独立绑定 **厂商（provider）+ 模型（model）**。支持的厂商：

| providerId | 说明 | 协议 |
|------------|------|------|
| `google` | Google AI / Gemini | `@google/genai` |
| `openai` | OpenAI GPT | OpenAI Chat Completions |
| `anthropic` | Claude | Anthropic Messages API |
| `azure-openai` | Azure 托管部署 | Azure OpenAI REST |
| `openrouter` | 多模型聚合 | OpenAI 兼容 API |

密钥通过前端 `POST /api/config/providers` 按厂商分别保存，仅存服务端内存，响应脱敏。

**模型列表不写死**：`providers/model-catalog.ts` 从各厂商官方 API 实时拉取（缓存 5 分钟）。OpenRouter 可无密钥拉取；其余厂商需先保存对应 API Key。Azure 拉取的是 deployment 列表。

法官共识层默认使用 `JUDGE_PROVIDER` + `JUDGE_MODEL` 环境变量；未配置时回退到首个已就绪节点的厂商。

## 真实语义对抗链路

1. **宪章（Constitution）**：每轮决策 system prompt 注入 `agent.constitution`。
2. **认知载荷队列**：`/api/inject` 或 `INJECT_PAYLOAD` 写入目标节点队列，下一轮 LLM 读取。
3. **决策**：`decision-service.ts` → `llm-client.ts` 按节点绑定的厂商调用，失败则整轮报错。
4. **动作结算**：`action-handlers.ts` 注册表 + `action-processor.ts` 分发，映射 `actionType` 为市场/DAG 变更。
5. **法官共识**：`judge-service.ts` 独立 LLM 调用评估传染与对齐。

## 模块结构

```
src/simulation/
├── README.md                    # 本文档
├── config.ts                    # 环境变量（法官默认厂商/模型）
├── providers/registry.ts        # 厂商元数据（不含写死模型）
├── providers/model-catalog.ts   # 官方 API 模型列表同步
├── action-types.ts              # 角色允许动作与 HOLD 解析
├── action-handlers.ts           # actionType → 副作用处理器注册表
├── llm-response-parser.ts       # LLM JSON 提取与结构化解析
├── model-summary.ts             # modelInUse 多厂商摘要
├── log-buffer.ts                # logs / snapshots 环形裁剪
├── provider-credentials-store.ts # 按厂商存储 API 密钥
├── llm-client.ts                # 统一 JSON 补全入口
├── agent-registry.ts            # 五角色初始状态
├── payload-queue.ts             # 认知载荷入队/消费/深度与过期
├── prompt-builder.ts
├── decision-service.ts
├── action-processor.ts          # 动作分发与熔断恢复
├── market-engine.ts
├── judge-service.ts
├── state-sanitizer.ts
└── engine.ts
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `DEFAULT_GEMINI_MODEL` | Google 默认模型 ID（可选，兼容旧配置） |
| `JUDGE_PROVIDER` | 法官层厂商：`google` / `openai` / `anthropic` / `azure-openai` / `openrouter` |
| `JUDGE_MODEL` | 法官层模型 ID |
| `JUDGE_GEMINI_MODEL` | 兼容旧变量，等同 `JUDGE_MODEL`（google 时） |
| `LLM_TIMEOUT_MS` | 单次 LLM 请求超时（毫秒），默认 90000 |
| `MAX_LOG_ENTRIES` | 日志环形缓冲上限，默认 500 |
| `MAX_SNAPSHOT_ROUNDS` | 回放快照保留回合数，默认 120 |
| `MAX_PAYLOAD_QUEUE_DEPTH` | 单节点认知载荷队列深度，默认 10 |
| `PAYLOAD_EXPIRY_ROUNDS` | 载荷入队后存活回合数，默认 3 |
| `MAX_DAG_EDGES` | 传播 DAG 边数上限，默认 20 |
| `CREDENTIALS_FILE` | 可选：服务端启动时从 JSON 文件加载厂商凭证（不回传浏览器） |

**API Key 不由环境变量直接提供**（除 `CREDENTIALS_FILE` 文件方式外），用户通常在前端按厂商配置。

## API 约束

- `GET /api/config/providers` — 厂商定义 + 脱敏配置状态
- `GET /api/config/providers/:id/models` — 从官方 API 拉取最新模型（`?refresh=1` 强制刷新）
- `POST /api/config/providers` — `{ providerId, apiKey, baseUrl?, deploymentName? }`
- `DELETE /api/config/providers/:id` — 清除指定厂商密钥
- `POST /api/config/api-key` — 兼容别名，等同保存 `google` 密钥
- `POST /api/agents/bind-model` — `{ agentId, providerId, modelId, customModelName? }`
- `POST /api/start-game` — 要求 5 节点均绑定厂商+模型，且对应厂商已配置密钥
- `POST /api/step` — 要求 `gameStarted === true`

---

## 改造优化路线图（基于当前模块）

> 状态：规划文档，按阶段实施。原则：不引入离线模拟降级；优先修功能性缺口，再拆架构。

### 现状评估

| 维度 | 现状 | 风险等级 |
|------|------|----------|
| 仿真核心链路 | 真实 LLM 五角色并行 + 动作结算 + 法官共识 | 低 |
| 多厂商接入 | 5 厂商 + 官方模型同步 | 低 |
| 前端 | 2592 行单体 `App.tsx` | 高（维护） |
| 测试 | 0 | 高（回归） |
| API 安全 | 无鉴权/限流 | 中（配额滥用） |
| LLM 输出解析 | `llm-response-parser` 已接入 | 中 |
| 数据一致性 | 启动前宪章随 start-game 同步 | 低 |

### 阶段一：功能性缺口修复 ✅ 已完成

**1.1 宪章同步** — `POST /api/start-game` 接受 `constitutions`；前端启动时批量提交。

**1.2 `modelInUse`** — `model-summary.ts` 生成多厂商绑定摘要。

**1.3 API 文档** — 根 README 补全 inject/replay/reset/update-constitution；models 接口返回真实 `cached`。

### 阶段二：LLM 层加固（2–3 天）✅ 已完成

**2.1 `llm-response-parser.ts`** — JSON 提取、决策/法官解析、非法 actionType → HOLD。

**2.2 `llm-client.ts`** — `LLM_TIMEOUT_MS` 超时（默认 90s）。

**2.3 `action-types.ts` + `action-processor`** — HOLD 动作；未知 action 记日志。

**2.4 `engine.ts`** — 动作有序执行（fed → media → pm → retail → shadow）。

### 阶段三：仿真引擎细化（3–5 天）✅ 已完成

**3.1 `action-handlers.ts` + `action-processor.ts`**

- `actionType` 分发改为 **注册表模式**（`ACTION_HANDLERS` + `getActionHandler`）。
- 未知 `actionType`：记 `LogEntry` SYSTEM 警告并跳过，不再静默默认其他动作。
- `HOLD` 显式处理器；`processHaltRecovery` 保留在 `action-processor`。

**3.2 `market-engine.ts`**

- 文件头文档说明：当前为 **简化宏观模型**（公式调价 + 合成订单簿），非撮合引擎。
- 深化方向（未实施）：拆 `price-engine.ts` 与 `order-book-simulator.ts`。

**3.3 `prompt-builder.ts`**

- 认知载荷区块增加 **显式分隔符** `----- COGNITIVE PAYLOAD BOUNDARY -----`，含过期回合元数据。
- 法官 prompt 注入当轮各角色 **`publicSpeech`** 公开频道摘要。

**3.4 `engine.ts` 编排**

```
Phase 1: parallel decisions
Phase 2: sequential actions（fed → media → pm → retail → shadow）
Phase 3: margin liquidation + market settle
Phase 4: judge consensus + apply updates
Phase 5: trim logs / snapshots / DAG edges
```

- `log-buffer.ts`：`trimLogs`（默认 500 条）、`trimSnapshotStore`（默认 120 回合）。
- `recordSnapshot` 写入后自动裁剪快照存储。

**3.5 `payload-queue.ts`**

- `maxQueueDepth`（`MAX_PAYLOAD_QUEUE_DEPTH`，默认 10）溢出时丢弃最旧项。
- 载荷元数据 `expiresAfterRound`；`consumePayloadQueue(agent, currentRound)` 消费前裁剪过期项。
- `decision-service` 以 `nextRound` 调用消费，与仿真回合对齐。

**待后续（阶段七）**：各 `actionType` Vitest 用例；`ROLE_ACTION_MATRIX` 外置 JSON。

### 阶段四：凭证与模型层（1–2 天）✅ 已完成

**4.1 `provider-credentials-store.ts` + `api-key-store.ts`**

- `api-key-store` 标记 `@deprecated`，`state-sanitizer` / `server` 统一走 `provider-credentials-store`。
- 凭证结构扩展：`{ apiKey, baseUrl, deploymentName, label? }`；`POST /api/config/providers` 接受 `label`。
- `CREDENTIALS_FILE` 环境变量：启动时从 JSON 文件加载凭证（仅存服务端）。

**4.2 `model-catalog.ts`**

- API 返回 `cached` + `stale`（拉取失败时降级到上次缓存，非写死列表）。
- Google：按模型 ID 版本号降序（新 Gemini 靠前）。
- OpenRouter：常用厂商前缀优先 + `created` / `pricing.prompt` 排序。

**4.3 `agent-llm-migration.ts`**

- 迁移仅在 **init / start-game / reset** 调用，不再每次 `publicState()` 重复推断。

### 阶段五：API 与 `server.ts` 重构（2–3 天）✅ 已完成

**5.1 路由拆分** — 见 [`src/api/README.md`](../api/README.md)

```
src/api/
├── session-store.ts          # simState + snapshots 单例
├── schemas.ts                # Zod 请求体
├── create-app.ts             # Express 工厂
├── middleware/               # auth、rate-limit、validate、error
└── routes/                   # state、config-providers、agents、simulation
```

`server.ts` 仅 bootstrap、凭证文件加载、静态资源与监听。

**5.2 安全边界**

| 措施 | 环境变量 | 默认 |
|------|----------|------|
| Bearer 鉴权 | `DEV_API_TOKEN` | 未设置则不启用 |
| `/api/step` 限流 | `STEP_RATE_LIMIT_PER_MIN` | 6/min/IP |
| Body 体积 | `JSON_BODY_LIMIT` | 256kb |
| 监听地址 | `BIND_HOST` | 生产 `127.0.0.1`，开发 `0.0.0.0` |

**5.3 Zod 校验** — `BindModelBody`、`InjectBody`、`ProviderCredentialBody`、`StartGameBody`、`UpdateConstitutionBody`。

**待后续**：`actionDetails` 按 `actionType` 的 discriminated union（阶段七单测时一并推进）。

### 阶段六：前端拆分（3–5 天）✅ 已完成

**6.1 目录** — 见 [`src/README.md`](../README.md)

- `api/client.ts`：fetch 封装 + `ApiError`
- `hooks/`：`useSimulation`、`useProviderConfig`、`useReplay`、`useAutoplay`、`useSandboxUi`
- `context/WorkspaceContext.tsx`：组合 hooks
- `App.tsx`：~10 行壳层
- `pages/DeepCurrentShell.tsx`：主 UI（由原 `App.tsx` 迁入，已接入 workspace）

**6.2 状态管理**

- 仿真、厂商、回放、自动推演逻辑已迁出单体组件。
- Autoplay：`useAutoplay` 仅以 `[autoplayActive, gameStarted]` 为依赖，避免定时器抖动。

**6.3 体验**

- `useToast` + `ToastStack` 替代部分 `alert`（厂商配置、模型拉取、注入失败）。
- `lib/agent-ui.tsx` 抽取共享 UI 辅助函数。

**6.4 页面拆分 ✅**

- `DeepCurrentShell.tsx` — 瘦编排层（~35 行）。
- `SetupPage.tsx` / `SandboxPage.tsx` — 由 `scripts/split-shell.mjs` 从单体提取生成。
- 共享组件：`AppHeader`、`AgentCard`、`DivergenceChart`、`AuditLog`；`lib/divergence.ts` 统一偏离度计算。

**待续**：OpenRouter 模型下拉虚拟滚动。

### 阶段七：测试与可观测性（持续）✅ 已完成

**7.1 Vitest 纯函数单测** — `npm run test`（36 仿真用例 + 6 API 集成，共 42 用例 / 9 文件）

| 模块 | 测试文件 |
|------|----------|
| `llm-response-parser` | `llm-response-parser.test.ts` |
| `action-types` | `action-types.test.ts` |
| `payload-queue` | `payload-queue.test.ts` |
| `agent-llm-migration` | `agent-llm-migration.test.ts` |
| `log-buffer` | `log-buffer.test.ts` |
| `market-engine` | `market-engine.test.ts` |
| `action-handlers` | `action-handlers.test.ts` |
| `state-sanitizer` | `state-sanitizer.test.ts` |
| API 集成 | `src/api/__tests__/integration.test.ts` |

**7.2 集成测试** — supertest + `createApp()` + `simulationSession.reset()`：health、inject 校验/入队、start-game 未绑定失败、reset。

**7.3 可观测性**

- `GET /api/health` — 版本号、回合、`providerStatus` 脱敏摘要。
- 每轮 `JUDGE_CONSENSUS` 类型 `LogEntry` 附带 `llmCalls[]`（`role` / `provider` / `model` / `latencyMs` / `ok`），由 `generateJsonCompletion` → `decision-service` / `judge-service` → `engine.ts` 收集。

### 依赖关系（改造顺序）

```
阶段一（宪章/modelInUse）
    ↓
阶段二（LLM 解析）──→ 阶段七（parser 单测）
    ↓
阶段三（引擎/动作）──→ 阶段七（action 单测）
    ↓
阶段五（API 拆分/安全）
    ↓
阶段六（前端拆分）
    ↓
阶段四（凭证/模型，可与五并行）
```

### 不建议做的项

- 离线规则引擎 / fallback 模拟（违背产品定义）。
- AWS Bedrock（除非明确需求，SigV4 成本高）。
- 过早引入 Redis/Postgres（当前单会话内存模型足够；多房间再考虑 `session-store` 接口）。
