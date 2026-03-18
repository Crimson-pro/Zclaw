# subtask_02 Skill 来源封闭化改造

| 属性 | 值 |
|---|---|
| Task ID | subtask_02 |
| 主线 | A. 安全治理 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-02-skill-source-lockdown` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_05 (高危动作兜底需要 Skill 管控基础) |

## 1. 背景与目标

### 为什么要做

OpenClaw 的插件/Skill 系统设计为开放生态，用户可以：
- 从 Clawhub 等外部市场下载安装任意插件
- 本地加载未经审核的第三方 Skill
- 插件可以访问文件系统、网络等敏感资源

这在企业场景下带来严重安全风险：
- **恶意代码风险**：未审核插件可能包含恶意代码
- **供应链攻击**：第三方依赖可能被污染
- **数据外泄**：插件可能将企业数据传输至外部

### 目标

改造 Skill/插件加载机制，使平台**仅允许使用企业审核通过的 Skill**，彻底封闭外部插件来源。

## 2. 范围与验收标准

### 做什么

- 改造插件发现/加载流程，实现企业级 Skill 白名单强制策略
- 禁用外部插件市场的安装通道
- 企业审核 Skill 的注册/管理机制

### 不做什么

- 不做 Skill 审核工作流（人工审核即可）
- 不做 Skill 版本管理系统（后续迭代）
- 不做 Skill 沙箱隔离增强（后续迭代）

### 验收标准

- **平台仅允许企业审核 Skill，无外部插件接入**
- 尝试安装/加载非白名单 Skill 时，返回明确拒绝信息
- 企业审核的 Skill 清单可通过配置管理

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/plugins/discovery.ts` | 插件发现与缓存机制 | 插件搜索路径和候选过滤，`CandidateBlockIssue` 阻止机制 |
| `src/config/plugins-allowlist.ts` | 插件白名单强制 | 已有 allow/deny 列表机制，需评估扩展方案 |
| `src/security/skill-scanner.ts` | Skill 安全扫描器 | 文件扫描、规则检查、缓存机制 |
| `src/plugins/enable.ts` | 插件启用/禁用逻辑 | 启用前的校验流程 |
| `src/plugins/bundle-manifest.ts` | 插件包清单管理 | 打包插件的元数据管理 |
| `src/agents/skills/` | Skill 加载和刷新 | Agent 侧的 Skill 加载入口 |
| `src/agents/skills-install.ts` | Skill 安装机制 | 安装通道需要封堵 |
| `src/config/types.plugins.ts` | 插件配置类型 | 配置结构定义 |
| `src/config/types.skills.ts` | Skill 配置类型 | Skill 相关配置 |

## 4. 技术调研要点

1. **现有 allow/deny 机制评估**：`plugins-allowlist.ts` 的 allow/deny 列表机制有多完善？是否支持强制模式（deny-by-default）？
2. **插件加载路径枚举**：除了 `discovery.ts` 中的标准路径，还有哪些途径可以加载插件？需要全部封堵。
3. **Skill 安全扫描器能力**：`skill-scanner.ts` 当前的扫描规则覆盖了哪些安全维度？企业场景是否需要增加自定义规则？
4. **打包插件 vs 动态插件**：`bundle-manifest.ts` 管理的打包插件和动态安装的插件，管控策略是否需要区分？
5. **Skill 安装通道**：`skills-install.ts` 的安装入口有哪些？如何彻底关闭外部安装通道？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
