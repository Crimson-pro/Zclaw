# subtask_33 死循环检测与中断机制

| 属性 | 值 |
|---|---|
| Task ID | subtask_33 |
| 主线 | C. Agent 稳定性 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-33-loop-detection` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_36 (飞书 API 防护依赖死循环检测) |

## 1. 背景与目标

### 为什么要做

V2.2 的稳定性三层防护中，死循环检测属于**第二层：调用防护**。

Agent 在执行复杂任务时，可能陷入循环调用：
- 相同的 tool call 被反复执行（如重复查询同一接口）
- 上下文压缩后丢失关键信息，导致 Agent 重复之前的动作
- 递归调用链过深，消耗大量资源

### 目标

实现死循环检测与中断机制，确保**检测到循环调用 >3 次自动中断**。

## 2. 范围与验收标准

### 做什么

- 循环调用检测算法（识别重复的 tool call 模式）
- 递归深度限制（最大递归深度 <=3，最多 8 次调用）
- 检测到循环后的中断与降级处理
- 中断后的用户通知

### 不做什么

- 不做复杂的循环模式学习（规则匹配即可）
- 不做循环原因自动诊断
- 不做跨 Agent 的循环检测

### 验收标准

- **检测到循环调用 >3 次自动中断**
- 递归重试深度 <=3（最多 8 次，可控）
- 中断后用户收到明确提示（哪个操作在循环）
- 循环事件被记录到审计日志

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/agents/pi-embedded-runner/compaction-timeout.ts` | 上下文压缩超时 | 压缩循环的安全超时机制 |
| `src/agents/pi-embedded-runner/run/compaction-retry-aggregate-timeout.ts` | 重试聚合超时 | 累积重试时间追踪 |
| `src/agents/compaction.ts` | 上下文溢出处理 | 自动压缩、重试逻辑、安全超时 |
| `src/agents/pi-embedded-runner/` | Agent 嵌入式运行器 | Agent 执行 tool call 的主循环 |
| `src/agents/pi-embedded-error-observation.ts` | 嵌入式错误处理 | 错误观测和处理链 |

## 4. 技术调研要点

1. **现有重试/循环保护**：`compaction-timeout.ts` 和 `compaction-retry-aggregate-timeout.ts` 提供了什么级别的循环保护？是否只针对压缩操作？
2. **Tool Call 执行链路**：Agent 执行 tool call 的主循环在哪里？如何在循环中插入重复检测逻辑？
3. **循环检测算法**：如何判断两次 tool call 是"重复"的？精确匹配参数还是模糊匹配？需要考虑哪些边界情况？
4. **递归深度追踪**：Agent 是否支持嵌套调用（Agent 调用 Agent）？如何追踪当前递归深度？
5. **中断后的状态清理**：循环中断后，已执行的操作是否需要回滚？还是只停止后续执行？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
