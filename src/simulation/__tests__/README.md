# 仿真引擎单测

运行：`npm run test`（项目根目录）

## 覆盖范围

纯函数模块，不调用真实 LLM 或网络：

- JSON 解析与 actionType 白名单
- 认知载荷队列深度 / 过期
- 厂商推断与绑定迁移
- 日志 / 快照裁剪
- 市场强平与 halt 波动
- 动作处理器副作用
- 公开状态密钥脱敏

## 夹具

`fixtures.ts` 提供 `testAgent()`、`testSimState()`、`testTrace()` 供各测试复用。
