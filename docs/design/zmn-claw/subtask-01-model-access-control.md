# subtask_01 模型配置锁定

| 属性 | 值 |
|---|---|
| Task ID | subtask_01 |
| 主线 | A. 安全治理 |
| 优先级 | P0（简化版，工作量低） |
| Git Branch | `feature/zmn-subtask-01-model-access-control` |
| 状态 | 待开发 |
| 依赖 | subtask_06 (私有化部署完成) |
| 被依赖 | subtask_05 (高危动作兜底需要模型管控基础) |

## 1. 背景与目标

### 企业基础设施前提

公司已为每位员工提供：
- **固定的模型 API 地址**（企业统一的模型网关入口）
- **每人一个 API Key**（用于身份识别和调用鉴权）

模型的访问控制、鉴权、配额管理由公司的模型网关统一负责，平台侧不需要重复建设这些能力。

### 为什么仍然需要做

虽然模型网关已经在基础设施层做了管控，但 OpenClaw 原生设计允许用户自由配置任意模型提供商（OpenAI、Anthropic、Google 等）。如果不在平台侧锁定配置：
- 用户可能手动添加外部 provider，绕过企业模型网关
- 误配置可能导致数据意外发往公网

### 目标

在配置层**锁定模型 provider 为公司指定的固定地址**，禁止用户自行添加或切换其他 provider。确保所有模型调用都经过企业模型网关。

## 2. 范围与验收标准

### 做什么

- 将默认模型 provider 配置为公司固定 API 地址
- 锁定 provider 配置，禁止用户通过配置文件或 CLI 添加/切换其他 provider
- 支持每用户 API Key 的配置方式（员工各自配置自己的 Key）

### 不做什么

- 不做模型白名单过滤引擎（公司模型网关已管控）
- 不做模型调用的计费/配额系统（公司模型网关已管控）
- 不做模型性能监控（后续迭代）
- 不做复杂的多 provider 切换逻辑
- 不改动模型调用的核心推理逻辑

### 验收标准

- **平台所有模型调用仅发往公司指定的固定 API 地址**
- 用户无法通过配置或 CLI 添加外部模型 provider
- 每位员工可配置自己的 API Key
- 配置错误时有清晰的错误提示

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/agents/defaults.ts` | 默认模型提供商配置 | 将默认 provider 锁定为企业地址 |
| `src/config/types.models.ts` | 模型提供商配置类型定义 | 评估是否需要新增"锁定"标记字段 |
| `src/agents/model-auth.ts` | 模型认证与权限管理 | API Key 传递逻辑，确保正确传递员工个人 Key |
| `src/agents/model-auth-profiles.ts` | 认证配置文件管理 | 每用户 API Key 的存储方式 |
| `src/agents/model-catalog.ts` | 模型目录加载与发现 | 模型发现时过滤掉非企业 provider |
| `src/agents/model-selection.ts` | 模型选择和规范化逻辑 | 选择时确保只能选企业 provider 下的模型 |

## 4. 技术调研要点

1. **企业模型网关协议**：公司的固定 API 地址兼容哪种协议？OpenAI 兼容格式？OpenClaw 现有的哪个 provider 类型（openai/ollama/custom）可以直接对接？
2. **配置锁定方案**：如何防止用户修改 provider 配置？方案对比：(a) 配置文件写保护 (b) 代码层面忽略非企业 provider (c) 配置验证时拒绝非法 provider。
3. **API Key 配置方式**：员工配置自己的 Key 走什么流程？环境变量、`openclaw config set`、还是 auth profile？哪种方式对非技术用户最友好？
4. **与 subtask_06 合并可能性**：此任务工作量较小，是否可以在私有化部署（subtask_06）中一并完成，作为部署配置的一部分？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
