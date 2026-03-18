# subtask_31 Agent 崩溃自动恢复机制

| 属性 | 值 |
|---|---|
| Task ID | subtask_31 |
| 主线 | C. Agent 稳定性 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-31-crash-recovery` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_34 (错误分级依赖崩溃恢复基础) |

## 1. 背景与目标

### 为什么要做

产品战略明确要求：Agent 不能崩溃、无响应、死循环，必须 Robust。

在企业生产环境中，Agent 崩溃会直接影响交付经理的日常工作：
- 正在处理的审核任务中断，需要人工重新发起
- 崩溃期间的业务请求丢失
- 用户信任度下降，抗拒使用 Agent

V2.2 的稳定性三层防护中，崩溃恢复属于**第三层：兜底保障**。

### 目标

实现 Agent 崩溃自动恢复机制，确保**崩溃后 5 秒内自动重启，状态可恢复**。

## 2. 范围与验收标准

### 做什么

- 崩溃检测机制（进程退出检测、心跳超时检测）
- 自动重启逻辑（带重启次数限制和退避策略）
- 会话状态保存与恢复（崩溃时保存进度，重启后恢复）
- 崩溃事件通知（通知交付经理 Agent 已恢复）

### 不做什么

- 不做分布式会话检查点（单节点方案即可）
- 不做复杂的状态机恢复（恢复到最后已知状态即可）
- 不做崩溃根因自动分析

### 验收标准

- **崩溃后 5 秒内自动重启，状态可恢复**
- Agent 进程意外退出后，自动重启并恢复到最后已知状态
- 连续崩溃 3 次后停止重启，转人工处理
- 崩溃和恢复事件被记录到审计日志

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/agents/subagent-orphan-recovery.ts` | 孤立子 Agent 恢复 | 现有恢复流程：检测 abortedLastRun、生成恢复消息、重发 |
| `src/agents/subagent-lifecycle-events.ts` | 子 Agent 生命周期事件 | announce->pending->running->done/failed 状态机 |
| `src/acp/persistent-bindings.lifecycle.ts` | ACP 绑定生命周期 | 持久绑定的生命周期管理 |
| `src/agents/pi-embedded-subscribe.handlers.lifecycle.ts` | 嵌入式运行时生命周期 | 内嵌 Agent 的生命周期处理 |
| `src/cli/daemon-cli/lifecycle-core.ts` | 守护程序生命周期 | 进程级别的启停管理 |

## 4. 技术调研要点

1. **现有恢复机制评估**：`subagent-orphan-recovery.ts` 的恢复流程有多完善？它检测 `abortedLastRun` 后生成合成恢复消息的方式是否可靠？恢复延迟默认 5 秒是否满足需求？
2. **会话状态持久化**：Agent 会话的状态保存在哪里？`~/.openclaw/agents/<agentId>/sessions/*.jsonl` 是否包含足够的信息来恢复中断的工作流？
3. **崩溃检测机制**：当前如何检测 Agent 崩溃？是依赖进程退出信号还是心跳超时？是否需要增加心跳检测？
4. **重启退避策略**：连续崩溃时如何避免"崩溃->重启->崩溃"的无限循环？`auth-profiles/usage.ts` 中的冷却期机制能否复用？
5. **恢复消息设计**：恢复后给用户发送什么消息？需要包含哪些上下文信息（中断时的任务、已完成的步骤）？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
