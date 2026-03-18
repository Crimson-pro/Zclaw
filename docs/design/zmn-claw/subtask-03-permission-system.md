# subtask_03 权限体系基础版搭建

| 属性 | 值 |
|---|---|
| Task ID | subtask_03 |
| 主线 | A. 安全治理 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-03-permission-system` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_05 (高危动作兜底依赖权限体系) |

## 1. 背景与目标

### 为什么要做

OpenClaw 原生权限设计较为宽松，主要面向个人用户场景：
- 默认权限边界宽泛，缺乏精细化的角色控制
- 无岗位级别的权限隔离
- 缺少操作级别的权限校验

企业场景要求：
- **最小权限原则**：每个岗位只能访问其工作所需的资源
- **操作隔离**：交付经理不能执行管理员操作
- **可审计**：所有权限变更和授权决策可追溯

### 目标

搭建基础版权限体系，使交付经理岗位具备**基础角色权限控制**，为后续精细化权限管理打基础。

## 2. 范围与验收标准

### 做什么

- 基于现有 `OperatorScope` 体系设计岗位角色模型
- 实现交付经理角色的权限配置
- 角色与 Agent/Skill 访问权限的绑定机制

### 不做什么

- 不做完整的 RBAC 管理后台（后续迭代）
- 不做多租户权限隔离（当前为单企业场景）
- 不做细粒度的字段级权限控制

### 验收标准

- **交付经理岗位具备基础角色权限控制**
- 不同角色的用户访问相同接口，得到不同的权限响应
- 权限配置可通过配置文件管理

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/gateway/auth.ts` | 网关认证解析（~15KB） | 认证层级体系：无->令牌->密码->trusted-proxy->tailscale |
| `src/gateway/method-scopes.ts` | 操作权限范围定义 | `OperatorScope[]` 定义，可扩展为角色映射 |
| `src/agents/auth-profiles/` | 认证配置文件系统（~13个文件） | auth profile 的存储、使用统计、冷却期管理 |
| `src/agents/auth-profiles/store.ts` | AuthProfileStore 持久化 | 持久化存储机制 |
| `src/agents/auth-profiles/types.ts` | 凭据类型定义 | ApiKeyCredential, OAuthCredential, TokenCredential |
| `src/agents/auth-profiles/usage.ts` | 使用统计与冷却 | 失败追踪、冷却期管理 |
| `src/gateway/auth-rate-limit.ts` | 认证速率限制 | 现有的 rate limit 机制 |
| `src/agents/agent-scope.ts` | Agent 范围隔离 | Agent 级别的隔离边界 |

## 4. 技术调研要点

1. **OperatorScope 体系分析**：`method-scopes.ts` 中定义了哪些操作范围？是否足够支撑岗位级别的权限控制？
2. **认证链路完整分析**：`auth.ts` 中的认证层级如何工作？如何在其中插入角色校验层？
3. **角色模型设计**：企业场景需要哪些角色？初步考虑：管理员、交付经理、只读用户。如何映射到现有的 scope 体系？
4. **Agent 隔离边界**：`agent-scope.ts` 提供了什么级别的隔离？是否可以基于此实现岗位级别的 Agent 访问控制？
5. **配置存储方案**：角色-权限映射关系存在哪里？配置文件还是独立存储？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
