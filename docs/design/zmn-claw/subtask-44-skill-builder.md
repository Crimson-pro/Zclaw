# subtask_44 Skill 构造器设计

| 属性 | 值 |
|---|---|
| Task ID | subtask_44 |
| 主线 | F. Skill 构造与业务流程编排 |
| 优先级 | P1 |
| 期次 | 2 期 |
| Git Branch | `feature/zmn-subtask-44-skill-builder` |
| 状态 | 待开发 |
| 依赖 | 无（1 期平台底座完成后启动） |
| 被依赖 | subtask_45 (模板库), subtask_46 (审核流程), subtask_47 (调用统计) |

## 1. 背景与目标

### 角色定义：超级个体

超级个体是 ZMN-CLAW 中专门负责 Skill 构造的角色，与业务负责人的职责边界明确：
- **业务负责人**：使用已有 Skill 编排流程，不参与 Skill 开发
- **超级个体**：听取业务负责人的需求，构造新 Skill，不参与日常业务监管

### 使用场景

业务负责人在编排流程时发现缺少某个 Skill（如"客户满意度回访"），向超级个体提出需求。超级个体基于以下方式构造 Skill：
- **提示词方式**：通过编写 system prompt 定义 Skill 的行为逻辑
- **MCP 工具封装**：将已有的 MCP 接口封装为 Skill
- **交付物组合**：组合现有能力构造新 Skill

### 目标

提供 Skill 构造器，使**超级个体可通过提示词/交付物快速构造 Skill**。

## 2. 范围与验收标准

### 做什么

- Skill 构造的标准化流程（需求收集 -> 设计 -> 构造 -> 测试 -> 提交审核）
- 提示词驱动的 Skill 构造方式
- MCP 工具到 Skill 的封装工具
- Skill 的本地测试与调试能力
- Skill 元数据定义（名称、描述、输入/输出参数、版本）

### 不做什么

- 不做代码生成式的 Skill 构造（安全边界：不做自由代码生成）
- 不做 Skill 的可视化编程界面
- 不做 Skill 的自动测试用例生成

### 验收标准

- 超级个体可通过提示词/交付物快速构造 Skill
- 构造的 Skill 可在本地测试验证
- Skill 包含完整的元数据（供编排器使用）
- 构造完成后可提交审核（对接 subtask_46）

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `skills/` | 内置 Skill 目录 | 现有 Skill 的目录结构和定义规范 |
| `src/agents/skills/` | Skill 加载和刷新 | Skill 的运行时加载机制 |
| `src/agents/skills-install.ts` | Skill 安装机制 | 新 Skill 的安装和注册流程 |
| `src/security/skill-scanner.ts` | Skill 安全扫描器 | 新 Skill 的安全检查 |
| `src/plugins/discovery.ts` | 插件发现 | Skill 的发现和注册 |
| `extensions/` | 扩展插件目录 | 参考现有扩展的开发模式 |

## 4. 技术调研要点

1. **Skill 定义规范**：现有 Skill 的标准结构是什么？包含哪些文件？`openclaw.plugin.json` 的 schema 是什么？
2. **提示词 Skill 的实现**：纯提示词驱动的 Skill 如何定义？是否等同于"带特定 system prompt 的 Agent 模板"？
3. **MCP 封装简化**：将 MCP 工具封装为 Skill 的最简路径是什么？能否做到填表式操作（指定 MCP endpoint、选择 tool、配置参数映射）？
4. **Skill 开发环境**：超级个体在什么环境下构造 Skill？需要 IDE 还是平台内提供在线编辑？
5. **安全边界**：如何确保 Skill 构造不突破"不做自由代码生成"的安全边界？提示词方式和 MCP 封装方式的安全风险分别是什么？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
