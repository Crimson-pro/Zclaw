# subtask_32 无响应超时熔断机制

| 属性 | 值 |
|---|---|
| Task ID | subtask_32 |
| 主线 | C. Agent 稳定性 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-32-timeout-circuit-breaker` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_36 (飞书 API 防护依赖超时熔断) |

## 1. 背景与目标

### 为什么要做

V2.2 的稳定性三层防护中，超时熔断属于**第二层：调用防护**。

Agent 在调用外部系统（MCP 工具、模型 API）时，可能因为外部系统无响应而卡住。如果没有超时机制：
- 用户等待无响应，体验极差
- 资源被占用无法释放
- 业务流程无法推进

### 目标

实现无响应超时熔断机制，确保**单步操作 >30 秒自动熔断，转人工**。

## 2. 范围与验收标准

### 做什么

- 单步操作超时检测（模型调用、MCP 工具调用、Skill 执行）
- 超时后的熔断处理（中止当前操作、释放资源）
- 连续失败的熔断策略（连续失败 3 次自动熔断整个流程）
- 熔断后的人工转接机制

### 不做什么

- 不做自适应超时（根据历史性能动态调整）
- 不做半开状态恢复（断路器半开重试）
- 不做分布式熔断器

### 验收标准

- **单步操作 >30 秒自动熔断，转人工**
- 超时后用户收到明确提示（哪个操作超时了）
- 连续失败 3 次后自动熔断整个流程，转人工处理
- 超时和熔断事件被记录到审计日志

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/agents/timeout.ts` | Agent 超时配置 | 默认 600 秒，最大安全值，可配置 |
| `src/agents/failover-error.ts` | 故障转移错误分类 | FailoverError 类：reason, provider, model, status |
| `src/infra/fixed-window-rate-limit.ts` | 固定窗口速率限制 | 可配置请求数和窗口，返回 allowed/retryAfterMs |
| `src/agents/pi-embedded-runner/compaction-timeout.ts` | 上下文压缩超时 | 安全超时防止无限压缩循环 |
| `src/agents/pi-embedded-runner/run/compaction-retry-aggregate-timeout.ts` | 重试聚合超时 | 累积时间追踪 |
| `src/agents/live-model-errors.ts` | 实时模型错误分类 | 模型超时检测（regex 匹配） |
| `src/infra/abort-signal.ts` | 中止信号处理 | 操作中止机制 |

## 4. 技术调研要点

1. **现有超时机制评估**：`timeout.ts` 的默认 600 秒对企业场景是否合适？需要改为 30 秒。但不同操作类型是否需要不同的超时值？
2. **超时粒度**：当前超时是 Agent 整体级别还是单步操作级别？如果是整体级别，如何实现单步操作超时？
3. **中止信号传播**：`abort-signal.ts` 的中止机制如何工作？超时后能否可靠中止正在进行的 HTTP 请求和 MCP 调用？
4. **熔断状态管理**：连续失败计数器如何维护？`rate-limit.ts` 的固定窗口机制能否复用来实现熔断器？
5. **转人工机制**：熔断后如何通知交付经理？通过消息通道（飞书？）还是平台内通知？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
