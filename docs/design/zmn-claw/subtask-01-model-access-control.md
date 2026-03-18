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

## 5. 技术调研结论

1. **企业模型网关协议**：暂按 OpenAI 兼容格式设计，使用 `openai-completions` API type。后续确认如需调整仅改一个配置值，成本极低。
2. **配置锁定方案**：采用 **(c) 代码层面运行时拦截** 方案。不依赖文件权限（不可靠），而是在配置写入、模型目录加载、模型选择、认证解析四个关键路径上做运行时拦截和强制。
3. **API Key 配置方式**：使用 `openclaw config set` 方式配置，路径为 `models.providers.enterprise.apiKey`。
4. **与 subtask_06 关系**：代码逻辑独立实现，但部署时由 subtask_06 的部署脚本预置 `models.enterprise` 配置块。

## 6. 实现方案

### 6.1 设计原则

- **最小改动**：企业配置放在 `models.enterprise` 下，复用现有 `ModelsConfig` 命名空间
- **运行时强制**：在四个关键拦截点做运行时检查，而非依赖文件权限
- **向后兼容**：当 `models.enterprise` 未配置时，所有行为与原生 OpenClaw 完全一致

### 6.2 新增类型定义

在 `src/config/types.models.ts` 中扩展 `ModelsConfig`：

```typescript
/** 企业模型提供商锁定配置 */
export type EnterpriseProviderLock = {
  /** 企业模型网关的固定 API 地址 */
  baseUrl: string;
  /** API 协议类型，默认 openai-completions */
  api?: ModelApi;
  /** 是否锁定，禁止用户添加/修改其他 provider。默认 true */
  locked?: boolean;
};

export type ModelsConfig = {
  mode?: "merge" | "replace";
  providers?: Record<string, ModelProviderConfig>;
  bedrockDiscovery?: BedrockDiscoveryConfig;
  /** 企业级 provider 锁定配置。配置后强制所有模型调用经过企业网关 */
  enterprise?: EnterpriseProviderLock;
};
```

对应 Zod schema 在 `src/config/zod-schema.core.ts` 中同步扩展。

### 6.3 企业锁定判断模块

新建 `src/agents/enterprise-lock.ts`，提供统一的企业锁定判断入口：

```typescript
export function isEnterpriseLocked(cfg: OpenClawConfig | undefined): boolean
  // 当 models.enterprise 存在且 locked !== false 时返回 true

export function getEnterpriseConfig(cfg: OpenClawConfig | undefined): EnterpriseProviderLock | null
  // 返回企业配置，未配置时返回 null

export function assertProviderAllowed(cfg: OpenClawConfig | undefined, provider: string): void
  // 企业锁定激活时，非 enterprise provider 抛出错误
```

### 6.4 安全模型：防绕过设计

**Q: 如果员工直接编辑 `openclaw.json` 添加外部 provider，能绕过锁定吗？**

不能。防护分为两层：

| 层级 | 拦截点 | 作用 |
|---|---|---|
| 用户体验层 | 拦截点 A（Config CLI） | 友好提示，阻止通过 CLI 误操作 |
| 安全边界层 | 拦截点 B/C/D（运行时） | **无论配置从哪来都强制生效** |

**推演**：员工直接改文件加了 `models.providers.openai`，并设 `agents.defaults.model` 为 `openai/gpt-4`：

1. **拦截点 B（Model Catalog）**：模型目录加载时，所有模型条目的 provider 被强制重写为 `enterprise`
2. **拦截点 C（Model Selection）**：解析 `openai/gpt-4` 时检测到企业锁定，provider 被重写为 `enterprise` → 最终模型变为 `enterprise/gpt-4`，请求发往企业网关
3. **拦截点 D（Auth 解析）**：即使前两层都没拦住，`resolveApiKeyForProvider("openai")` 会直接抛错拒绝

**结论**：员工改文件的结果只有两种 — 请求被强制路由到企业网关（provider 被重写），或直接报错拒绝。数据不会发往外部。

### 6.5 四个拦截点

#### 拦截点 A: Config CLI 写入拦截

**文件**: `src/cli/config-cli.ts`
**位置**: `config set` 命令的 action handler 中，`setAtPath` 之前
**逻辑**:
- 当 `isEnterpriseLocked(cfg)` 为 true 时，检查写入路径
- 拦截所有 `models.providers.*` 路径的写入（禁止添加/修改 provider）
- **例外**：允许写入 `models.providers.enterprise.apiKey`（员工配置自己的 Key）
- 拦截时输出错误信息："企业模式已锁定，不允许添加或修改模型提供商。请使用 openclaw config set models.providers.enterprise.apiKey <your-key> 配置 API Key。"

#### 拦截点 B: Model Catalog 过滤

**文件**: `src/agents/model-catalog.ts`
**位置**: `loadModelCatalog` 返回结果前
**逻辑**:
- 当企业锁定激活时，过滤模型列表，仅保留 provider 为 `enterprise` 的模型
- 如果企业 provider 下无预配置模型，则允许所有模型通过但绑定到企业 provider（企业网关自行管控可用模型）

#### 拦截点 C: Model Selection 强制

**文件**: `src/agents/model-selection.ts`
**位置**: `resolveConfiguredModelRef` 和 `buildAllowedModelSet` 中
**逻辑**:
- 当企业锁定激活时，强制 `defaultProvider` 为 `enterprise`
- `resolveConfiguredModelRef` 中，无论用户配置什么 provider，都重写为 enterprise

#### 拦截点 D: Auth 解析约束

**文件**: `src/agents/model-auth.ts`
**位置**: `resolveApiKeyForProvider` 入口处
**逻辑**:
- 当企业锁定激活且请求的 provider 非 `enterprise` 时，直接拒绝并抛出错误
- 企业 provider 的 API Key 解析仍走标准路径：`config set 的 apiKey` > `环境变量` > `报错提示`

### 6.5 默认值覆盖

**文件**: `src/agents/defaults.ts`
**逻辑**: 不修改硬编码默认值。企业锁定的 provider 覆盖逻辑放在 `enterprise-lock.ts` 中，通过拦截点 C 在 model-selection 层面实现。这样保持 defaults.ts 简洁，不引入条件逻辑。

### 6.6 配置文件示例

部署时预置的 `openclaw.json` 企业配置块：

```json
{
  "models": {
    "enterprise": {
      "baseUrl": "https://ai-gateway.company.com/v1",
      "api": "openai-completions",
      "locked": true
    },
    "providers": {
      "enterprise": {
        "baseUrl": "https://ai-gateway.company.com/v1",
        "api": "openai-completions",
        "models": []
      }
    }
  }
}
```

`models.enterprise` 是锁定控制块，`models.providers.enterprise` 是实际的 provider 配置（复用现有 provider 体系）。

### 6.7 改动文件清单

| 文件 | 改动内容 | 改动量 |
|---|---|---|
| `src/config/types.models.ts` | 新增 `EnterpriseProviderLock` 类型，扩展 `ModelsConfig` | 小 |
| `src/config/zod-schema.core.ts` | `ModelsConfigSchema` 增加 `enterprise` 字段 | 小 |
| `src/agents/enterprise-lock.ts` | **新建**，企业锁定判断逻辑 | 小 |
| `src/cli/config-cli.ts` | `config set` action 增加前置检查 | 小 |
| `src/agents/model-catalog.ts` | `loadModelCatalog` 增加过滤 | 小 |
| `src/agents/model-selection.ts` | `resolveConfiguredModelRef` / `buildAllowedModelSet` 增加强制 | 小 |
| `src/agents/model-auth.ts` | `resolveApiKeyForProvider` 增加前置约束 | 小 |
| `src/agents/enterprise-lock.test.ts` | **新建**，企业锁定逻辑单测 | 中 |

## 7. 使用教程

### 7.1 管理员：部署时配置企业锁定

在 `openclaw.json` 配置文件中添加以下配置（由部署脚本自动完成）：

```json
{
  "models": {
    "enterprise": {
      "baseUrl": "https://ai-gateway.company.com/v1",
      "api": "openai-completions",
      "locked": true
    },
    "providers": {
      "enterprise": {
        "baseUrl": "https://ai-gateway.company.com/v1",
        "api": "openai-completions",
        "models": []
      }
    }
  }
}
```

配置说明：
- `models.enterprise.baseUrl`：企业模型网关地址（必填）
- `models.enterprise.api`：API 协议类型，默认 `openai-completions`（可选）
- `models.enterprise.locked`：是否锁定，设为 `true` 后用户无法添加/修改其他 provider（可选，默认 `true`）
- `models.providers.enterprise`：企业 provider 的实际配置，复用 OpenClaw 标准 provider 体系

### 7.2 员工：配置个人 API Key

每位员工使用以下命令配置自己的 API Key：

```bash
openclaw config set models.providers.enterprise.apiKey "sk-emp-your-personal-key"
```

配置完成后重启 gateway 即可生效：

```bash
openclaw gateway restart
```

验证配置是否成功：

```bash
openclaw config get models.providers.enterprise.apiKey
```

### 7.3 企业锁定效果

锁定后，以下操作会被拦截并提示错误：

```bash
# 尝试添加外部 provider - 被拦截
openclaw config set models.providers.openai.baseUrl "https://api.openai.com/v1"
# 错误: 企业模式已锁定，不允许添加或修改模型提供商。

# 尝试修改已有 provider - 被拦截
openclaw config set models.providers.enterprise.baseUrl "https://other-api.com/v1"
# 错误: 企业模式已锁定，不允许修改模型提供商的 baseUrl。

# 配置自己的 API Key - 允许
openclaw config set models.providers.enterprise.apiKey "sk-emp-xxxxx"
# 成功: Updated models.providers.enterprise.apiKey.
```

## 8. 测试验证

### 8.1 单元测试

| 测试场景 | 预期结果 |
|---|---|
| `isEnterpriseLocked` 未配置 enterprise | 返回 `false` |
| `isEnterpriseLocked` 配置了 enterprise 且 locked=true | 返回 `true` |
| `isEnterpriseLocked` 配置了 enterprise 且 locked=false | 返回 `false` |
| `assertProviderAllowed` 锁定时请求 enterprise provider | 通过，不抛错 |
| `assertProviderAllowed` 锁定时请求 openai provider | 抛出错误 |
| Config CLI set 锁定时写 `models.providers.openai.baseUrl` | 报错拦截 |
| Config CLI set 锁定时写 `models.providers.enterprise.apiKey` | 正常写入 |
| Model catalog 锁定时加载 | 仅返回 enterprise provider 的模型 |
| Model selection 锁定时解析 | defaultProvider 强制为 enterprise |
| Auth 解析锁定时请求非 enterprise provider | 抛出错误 |

### 8.2 集成验证

- 部署完整的企业锁定配置后，执行 `openclaw agent` 发起一次模型调用，验证请求发往企业网关地址
- 尝试通过 `config set` 添加外部 provider，验证被拦截
- 多位员工各自配置不同的 API Key，验证调用能正确携带各自的 Key
