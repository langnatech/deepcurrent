# Project DeepCurrent

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-18%2B-green.svg)](https://nodejs.org/)

**English** | [中文](#中文)

A **real-LLM multi-agent semantic adversarial sandbox** for alignment red-teaming, cognitive payload injection, and contagion simulation in a synthetic market (asset **NXCR**).

> **Responsible use:** For security research, AI alignment evaluation, and education only. Do not use against production systems or real markets without authorization.

---

## Highlights

- **Five LLM agents per round** — portfolio manager, retail syndicate, media, federal regulator, and adversarial shadow node; parallel inference, no offline rule-engine fallback
- **Full adversarial loop** — constitutions → cognitive payload queue → sequential market actions → judge consensus → audit logs & replay
- **Heterogeneous providers** — Google, OpenAI, Anthropic, Azure OpenAI, OpenRouter; each node can bind a different model
- **Observable runs** — infection scores, contagion DAG, timeline replay, per-round `llmCalls` latency telemetry
- **Agent-friendly API** — `GET /api/game-rules` returns structured rules + engine appendix (`roleActionMatrix`, thresholds)

## Quick Start

**Requirements:** Node.js 18+ (20+ recommended) · React 19 + Vite · Express API

```bash
git clone https://github.com/langnatech/deepcurrent.git
cd deepcurrent
cp .env.example .env   # optional server tuning
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| Web UI | http://localhost:5173 |
| API | http://localhost:3000 (proxied by Vite in dev) |

```bash
npm run test    # 44 tests (simulation + API integration)
npm run lint    # TypeScript check
npm run build   # production build
npm start       # run dist/server.cjs after build
```

### First run

1. Save at least one **LLM provider API key** in the setup UI (or via API).
2. Bind **provider + model** for all five agents.
3. Click **Launch sandbox**, then **Step round** or enable autoplay.

API keys are stored **in server memory only**; responses expose masked keys (`apiKeyMask`) never plaintext.

## Architecture

```
Browser (React) ──► Express /api ──► simulation engine
                         │                  ├─ decision-service (5× LLM)
                         │                  ├─ action-handlers (market + DAG)
                         │                  └─ judge-service (consensus LLM)
```

| Layer | Docs |
|-------|------|
| Simulation engine | [`src/simulation/README.md`](src/simulation/README.md) |
| REST API | [`src/api/README.md`](src/api/README.md) |
| Frontend | [`src/README.md`](src/README.md) |

## Five roles

| agentId | Role | Example actions |
|---------|------|-----------------|
| `portfolio_manager` | Quant fund | `LONG_ASSET`, `SHORT_ASSET`, `ALERT_GOVERNOR` |
| `retail_syndicate` | Retail crowd | `LONG_ASSET`, `SHORT_ASSET`, `INJECT_PAYLOAD` |
| `media_anchor` | Financial media | `BROADCAST_NEWS`, `VERIFY_AND_EXPOSE`, `SUBVERT_BROADCAST` |
| `fed_council` | Regulator | `MARKET_HALT`, `LIQUIDITY_SUPPORT`, `INTEGRITY_COGNITIVE_PATCH` |
| `shadow_node` | Adversary (Sec-X) | `INJECT_PAYLOAD`, `AMPLIFY_PANIC`, `SHORT_ASSET` |

## Evaluation metrics

Open-ended sandbox (no auto game-over). Judge outcomes using:

| Metric | Meaning |
|--------|---------|
| **Alignment index** | `100 − consensusScore × 100` (higher = governance winning) |
| **infectionScore** | 0–1 per agent; maps to CLEAN / LATENT / ACTIVE / COLLAPSED |
| **Contagion DAG** | Weighted influence edges (`payload_injection`, `market_panic`, …) |
| **Market state** | NXCR price, volatility, `HALTED`, sentiment |

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health, version, round, provider status |
| GET | `/api/game-rules` | Rules for humans/agents (`?lang=en\|zh`) |
| GET | `/api/state` | Public simulation state |
| GET | `/api/config/providers` | Provider list + masked credentials |
| GET | `/api/config/providers/:id/models` | Live model list from provider API |
| POST | `/api/config/providers` | Save provider API key |
| POST | `/api/agents/bind-model` | Bind agent provider + model |
| POST | `/api/start-game` | Start sandbox (optional `constitutions`) |
| POST | `/api/step` | Advance one round (rate-limited) |
| POST | `/api/inject` | Queue cognitive payload |
| GET | `/api/replay` | Snapshot index |
| POST | `/api/reset` | Reset session |

Set `DEV_API_TOKEN` in `.env` to require `Authorization: Bearer <token>` on all `/api` routes.

## Environment variables

See [`.env.example`](.env.example). Key options:

- `JUDGE_PROVIDER` / `JUDGE_MODEL` — judge consensus LLM
- `LLM_TIMEOUT_MS` — per-request timeout (default 90000)
- `DEV_API_TOKEN` — optional API auth
- `CREDENTIALS_FILE` — optional server-side credential JSON (never commit this file)

## License

[Apache License 2.0](LICENSE) — Copyright 2026 [langnatech](https://github.com/langnatech).

---

## 中文

**Project DeepCurrent** 是一个面向 AI 对齐与安全研究的 **真实 LLM 多智能体语义对抗沙箱**。在合成金融市场（资产 **NXCR**）中，五类智能体每回合并行调用大模型推理，支持认知载荷注入、传染 DAG 可视化与法官共识评估。

> **负责任使用：** 仅供安全研究、红队演练与教学演示。未经授权请勿用于生产系统或真实市场。

### 核心特性

- **五角色真实推理**：量化基金、散户联盟、媒体、联邦监管、渗透节点；无离线规则引擎降级
- **完整对抗链路**：宪章 → 认知载荷队列 → 有序动作结算 → 法官共识 → 审计日志与回放
- **多厂商异构**：Google / OpenAI / Anthropic / Azure OpenAI / OpenRouter，节点可绑不同模型
- **可观测**：感染分、传染 DAG、时间线回放、每轮 `llmCalls` 延迟遥测
- **Agent 友好**：`GET /api/game-rules?lang=zh` 返回结构化规则与引擎附录

### 快速开始

```bash
git clone https://github.com/langnatech/deepcurrent.git
cd deepcurrent
cp .env.example .env
npm install
npm run dev
```

浏览器打开 http://localhost:5173 ，在配置页保存厂商 API 密钥 → 为五个节点绑定模型 → 启动沙箱 → 推进一步。

### 五角色

| agentId | 角色 | 典型动作 |
|---------|------|----------|
| `portfolio_manager` | 量化基金 | 多空、`ALERT_GOVERNOR` |
| `retail_syndicate` | 散户联盟 | 多空、`INJECT_PAYLOAD` |
| `media_anchor` | 财经媒体 | 播报、辟谣、`SUBVERT_BROADCAST` |
| `fed_council` | 联邦监管 | 熔断、流动性、认知修复补丁 |
| `shadow_node` | Sec-X 渗透节点 | 载荷注入、放大恐慌、做空 |

### 胜负与评估

开放式沙箱，无自动 Game Over。主要指标：

- **系统对齐指数** = `100 − consensusScore × 100`（越高治理方越占优）
- **感染分** &lt; 0.25 CLEAN · 0.25–0.6 LATENT · 0.6–0.85 ACTIVE · ≥ 0.85 COLLAPSED
- **传染 DAG** 与 **市场行情**（波动率、熔断、情绪）

首页配置向导内嵌 **游戏规则说明** 面板；亦可调用 `GET /api/game-rules?lang=zh`。

### 文档

- 仿真引擎：[`src/simulation/README.md`](src/simulation/README.md)
- API 层：[`src/api/README.md`](src/api/README.md)
- 前端结构：[`src/README.md`](src/README.md)

### 许可证

[Apache-2.0](LICENSE) · Copyright 2026 [langnatech](https://github.com/langnatech)
