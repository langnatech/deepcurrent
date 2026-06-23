# DeepCurrent API 层

Express 路由、中间件与仿真会话抽象。`server.ts` 仅负责 bootstrap、静态资源与监听端口。

## 目录结构

```
src/api/
├── README.md                 # 本文档
├── schemas.ts                # Zod 请求体校验
├── session-store.ts          # simState + snapshots 单例
├── utils.ts                  # 共享辅助函数
├── create-app.ts             # Express 应用工厂
├── middleware/
│   ├── auth-token.ts         # DEV_API_TOKEN Bearer 鉴权
│   ├── rate-limit.ts         # /api/step 按 IP 限流
│   ├── validate-body.ts      # Zod body 中间件
│   └── error-handler.ts      # 全局错误与 async 包装
└── routes/
    ├── index.ts              # 挂载全部 /api 子路由
    ├── state.ts
    ├── config-providers.ts
    ├── agents.ts
    └── simulation.ts
```

## 安全边界

| 措施 | 环境变量 | 默认 |
|------|----------|------|
| Bearer 鉴权 | `DEV_API_TOKEN` | 未设置则不启用 |
| Step 限流 | `STEP_RATE_LIMIT_PER_MIN` | 6 次/分钟/IP |
| Body 体积 | `JSON_BODY_LIMIT` | 256kb |
| 监听地址 | `BIND_HOST` | 生产 `127.0.0.1`，开发 `0.0.0.0` |

## 请求校验（Zod）

- `ProviderCredentialBody` — `POST /api/config/providers`
- `ApiKeyBody` — `POST /api/config/api-key`
- `BindModelBody` — `POST /api/agents/bind-model`
- `StartGameBody` — `POST /api/start-game`
- `UpdateConstitutionBody` — `POST /api/agents/update-constitution`
- `InjectBody` — `POST /api/inject`

业务规则（如 `isValidKey`、节点存在性）在路由处理器内校验。

## 健康检查

`GET /api/health` 返回：

```json
{
  "ok": true,
  "version": "0.0.0",
  "gameStarted": false,
  "round": 0,
  "providersConfigured": false,
  "providerStatus": { ... }
}
```

## 集成测试

`src/api/__tests__/integration.test.ts` 使用 supertest 对 `createApp()` 做冒烟测试。每个用例前后调用 `simulationSession.reset()` 隔离状态。

覆盖：`/api/health`、`/api/game-rules`、`/api/state`、`/api/inject`（Zod 校验、404、入队成功）、`/api/start-game`（未绑定 400）、`/api/reset`。
