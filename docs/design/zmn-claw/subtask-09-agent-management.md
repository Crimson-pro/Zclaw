# subtask_09 企业版 Agent 管理入口整理

| 属性 | 值 |
|---|---|
| Task ID | subtask_09 |
| 主线 | B. 平台改造 |
| 优先级 | P1 |
| Git Branch | `feature/zmn-subtask-09-agent-management` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署), subtask_07 (环境稳定性) |
| 被依赖 | 无 |

## 1. 背景与目标

### 为什么要做

OpenClaw 的 Agent 管理分散在 CLI 命令、配置文件、ACP 控制平面等多个入口，面向开发者设计。企业管理员需要一个统一、清晰的 Agent 管理入口来：
- 查看当前运行的 Agent 列表和状态
- 启停/重启 Agent
- 查看 Agent 的 Skill 绑定和配置
- 管理 Agent 的基础配置

### 目标

整理并提供**基础的 Agent 配置与管理入口**，使企业管理员可以统一管理平台上的 Agent。

## 2. 范围与验收标准

### 做什么

- 梳理现有 Agent 管理能力（CLI、配置、ACP）
- 统一 Agent 状态查询入口
- Agent 启停/重启的标准化操作
- Agent 配置查看与基础修改

### 不做什么

- 不做图形化管理界面（CLI 管理即可）
- 不做 Agent 的实时监控面板
- 不做 Agent 的自动扩缩容

### 验收标准

- **平台具备基础的 Agent 配置与管理入口**
- 管理员可通过统一命令查看所有 Agent 状态
- 管理员可通过统一命令启停/重启 Agent
- Agent 配置变更后可立即生效

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/acp/control-plane/` | ACP 控制平面（10+文件） | Agent 生命周期管理的核心 |
| `src/agents/acp-spawn.ts` | ACP Agent 生成 | Agent 实例创建流程 |
| `src/cli/daemon-cli/` | 守护程序 CLI 命令 | 现有的 CLI 管理入口 |
| `src/cli/daemon-cli/lifecycle-core.ts` | 守护程序生命周期 | 启停重启逻辑 |
| `src/agents/agent-scope.ts` | Agent 范围隔离 | Agent 隔离和配置 |
| `src/agents/agent-paths.ts` | Agent 工作目录路径 | Agent 数据存储位置 |
| `src/agents/auth-health.ts` | 认证健康检查 | Agent 健康状态检测 |

## 4. 技术调研要点

1. **现有管理入口盘点**：CLI 中有哪些 Agent 相关的命令？ACP 控制平面提供了哪些管理 API？配置文件可以控制 Agent 的哪些行为？
2. **ACP 控制平面能力**：`control-plane/` 目录下的管理能力有多完善？是否已经支持列表/启停/重启？
3. **状态可观测性**：当前能获取到 Agent 的哪些状态信息？运行状态、资源使用、错误计数？
4. **管理命令设计**：企业管理员需要哪些命令？初步清单：`zmn agent list`、`zmn agent status <id>`、`zmn agent restart <id>`、`zmn agent config <id>`。
5. **与岗位配置集成**：Agent 管理入口如何与 subtask_08 的岗位配置机制集成？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
