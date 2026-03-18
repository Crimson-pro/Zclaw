# 啄木鸟 Claw (ZMN-CLAW) 企业版开发文档索引

## 项目背景

啄木鸟 Claw 是基于 OpenClaw 二次开发、面向企业私有化部署、具备安全治理与业务接入能力的企业级 AI Agent 平台。

核心特征：
- **私有化部署**：企业内网隔离，不暴露公网
- **安全可控**：模型、Skill、权限、数据全链路管控
- **业务可接入**：通过 MCP 对接企业业务系统
- **岗位可定制**：按岗位培养专属 Agent 能力

MVP 目标：1 个月内完成交付经理「取消任务审核」场景闭环。

## 主线概览

| 主线 | 目标 | 子任务数 | 期次 |
|---|---|---|---|
| A. 安全治理 | 模型、Skill、权限、审计管控 | 5 (P0x4, P1x1) | 1 期 |
| B. 平台改造 | OpenClaw 企业化改造 | 4 (P0x2, P1x2) | 1 期 |
| C. Agent 稳定性 | 崩溃恢复、超时熔断、死循环检测 | 6 (P0x6) | 1 期 |
| F. Skill 构造与编排 | 业务负责人自助编排 + 超级个体构造 Skill | 7 (P1x5, P2x2) | 2 期 |

### 平台使用模式（终态）

| 模式 | 角色 | 说明 |
|---|---|---|
| 模式 1：日常监管 | 业务负责人 | 监管已有 Skill 构建出来的业务流程是否正常运营 |
| 模式 2：新流程编排 | 业务负责人 | 选择已有 Skill -> 编排新流程 -> 测试验证 -> 上线运行 |
| 模式 3：Skill 构造 | 超级个体 | 接收需求 -> 构造 Skill -> 提交审核 -> 上线供业务负责人使用 |

### 角色分工

| 角色 | 能力 | 责任边界 |
|---|---|---|
| 业务负责人 | 编排流程、日常监管 | 不构造 Skill，只使用已有 Skill |
| 超级个体 | 构造 Skill、响应需求 | 不参与日常监管，专注 Skill 开发 |
| 平台管理员 | 审核 Skill、管控权限 | 安全治理、权限控制 |

## 任务总览

### 1 期：A + B + C

| Task ID | 主线 | 任务名称 | 优先级 | Git Branch | 文档 | 依赖 |
|---|---|---|---|---|---|---|
| subtask_01 | A | 模型配置锁定（简化版） | P0 | `feature/zmn-subtask-01-model-access-control` | [subtask-01](subtask-01-model-access-control.md) | subtask_06 |
| subtask_02 | A | Skill 来源封闭化改造 | P0 | `feature/zmn-subtask-02-skill-source-lockdown` | [subtask-02](subtask-02-skill-source-lockdown.md) | subtask_06 |
| subtask_03 | A | 权限体系基础版搭建 | P0 | `feature/zmn-subtask-03-permission-system` | [subtask-03](subtask-03-permission-system.md) | subtask_06 |
| subtask_04 | A | 审计日志基础版搭建 | P0 | `feature/zmn-subtask-04-audit-logging` | [subtask-04](subtask-04-audit-logging.md) | subtask_06 |
| subtask_05 | A | 高危动作人工兜底策略配置 | P1 | `feature/zmn-subtask-05-high-risk-guardrail` | [subtask-05](subtask-05-high-risk-guardrail.md) | subtask_03, subtask_04 |
| subtask_06 | B | OpenClaw 私有化部署改造 | P0 | `feature/zmn-subtask-06-private-deployment` | [subtask-06](subtask-06-private-deployment.md) | 无 |
| subtask_07 | B | 企业版运行环境稳定性验证 | P0 | `feature/zmn-subtask-07-env-stability` | [subtask-07](subtask-07-env-stability.md) | subtask_06 |
| subtask_08 | B | 企业岗位配置机制设计 | P1 | `feature/zmn-subtask-08-role-config` | [subtask-08](subtask-08-role-config.md) | subtask_06, subtask_07 |
| subtask_09 | B | 企业版 Agent 管理入口整理 | P1 | `feature/zmn-subtask-09-agent-management` | [subtask-09](subtask-09-agent-management.md) | subtask_06, subtask_07 |
| subtask_31 | C | Agent 崩溃自动恢复机制 | P0 | `feature/zmn-subtask-31-crash-recovery` | [subtask-31](subtask-31-crash-recovery.md) | subtask_06 |
| subtask_32 | C | 无响应超时熔断机制 | P0 | `feature/zmn-subtask-32-timeout-circuit-breaker` | [subtask-32](subtask-32-timeout-circuit-breaker.md) | subtask_06 |
| subtask_33 | C | 死循环检测与中断机制 | P0 | `feature/zmn-subtask-33-loop-detection` | [subtask-33](subtask-33-loop-detection.md) | subtask_06 |
| subtask_34 | C | 错误分级与降级策略 | P0 | `feature/zmn-subtask-34-error-classification` | [subtask-34](subtask-34-error-classification.md) | subtask_31 |
| subtask_35 | C | 异常告警与人工介入通道 | P0 | `feature/zmn-subtask-35-alert-human-escalation` | [subtask-35](subtask-35-alert-human-escalation.md) | subtask_34 |
| subtask_36 | C | 飞书 API 异常专项防护 | P0 | `feature/zmn-subtask-36-feishu-api-protection` | [subtask-36](subtask-36-feishu-api-protection.md) | subtask_32, subtask_33 |

### 2 期：F. Skill 构造与业务流程编排

| Task ID | 主线 | 任务名称 | 优先级 | Git Branch | 文档 | 依赖 |
|---|---|---|---|---|---|---|
| subtask_41 | F | 业务流程编排器设计 | P1 | `feature/zmn-subtask-41-workflow-orchestrator` | [subtask-41](subtask-41-workflow-orchestrator.md) | 1 期完成 |
| subtask_42 | F | Skill 可视化选择与配置 | P1 | `feature/zmn-subtask-42-skill-visual-config` | [subtask-42](subtask-42-skill-visual-config.md) | subtask_41 |
| subtask_43 | F | 流程测试与验证机制 | P1 | `feature/zmn-subtask-43-workflow-testing` | [subtask-43](subtask-43-workflow-testing.md) | subtask_42 |
| subtask_44 | F | Skill 构造器设计 | P1 | `feature/zmn-subtask-44-skill-builder` | [subtask-44](subtask-44-skill-builder.md) | 1 期完成 |
| subtask_45 | F | Skill 模板库建设 | P2 | `feature/zmn-subtask-45-skill-templates` | [subtask-45](subtask-45-skill-templates.md) | subtask_44 |
| subtask_46 | F | Skill 审核与上线流程 | P1 | `feature/zmn-subtask-46-skill-review-pipeline` | [subtask-46](subtask-46-skill-review-pipeline.md) | subtask_44 |
| subtask_47 | F | Skill 调用统计与反馈 | P2 | `feature/zmn-subtask-47-skill-analytics` | [subtask-47](subtask-47-skill-analytics.md) | subtask_44 |

## 依赖关系图

### 1 期：A + B + C

```mermaid
graph TD
    subgraph "B. 平台改造"
        ST06[subtask_06<br/>私有化部署] --> ST07[subtask_07<br/>环境稳定性]
        ST07 --> ST08[subtask_08<br/>岗位配置]
        ST07 --> ST09[subtask_09<br/>Agent 管理]
    end

    subgraph "A. 安全治理"
        ST06 --> ST01[subtask_01<br/>模型配置锁定]
        ST06 --> ST02[subtask_02<br/>Skill 封闭]
        ST06 --> ST03[subtask_03<br/>权限体系]
        ST06 --> ST04[subtask_04<br/>审计日志]
        ST03 --> ST05[subtask_05<br/>高危兜底]
        ST04 --> ST05
    end

    subgraph "C. Agent 稳定性"
        ST06 --> ST31[subtask_31<br/>崩溃恢复]
        ST06 --> ST32[subtask_32<br/>超时熔断]
        ST06 --> ST33[subtask_33<br/>死循环检测]
        ST31 --> ST34[subtask_34<br/>错误分级]
        ST34 --> ST35[subtask_35<br/>告警介入]
        ST32 --> ST36[subtask_36<br/>飞书防护]
        ST33 --> ST36
    end

    style ST06 fill:#e74c3c,color:#fff
    style ST01 fill:#3498db,color:#fff
    style ST02 fill:#3498db,color:#fff
    style ST03 fill:#3498db,color:#fff
    style ST04 fill:#3498db,color:#fff
    style ST05 fill:#95a5a6,color:#fff
    style ST08 fill:#95a5a6,color:#fff
    style ST09 fill:#95a5a6,color:#fff
```

> 红色 = 关键起始点 | 蓝色 = P0 | 灰色 = P1

### 2 期：F. Skill 构造与编排

```mermaid
graph TD
    subgraph "F. Skill 构造与业务流程编排"
        PHASE1[1 期完成] --> ST41[subtask_41<br/>流程编排器]
        PHASE1 --> ST44[subtask_44<br/>Skill 构造器]
        ST41 --> ST42[subtask_42<br/>Skill 可视化配置]
        ST42 --> ST43[subtask_43<br/>流程测试验证]
        ST44 --> ST45[subtask_45<br/>Skill 模板库]
        ST44 --> ST46[subtask_46<br/>Skill 审核上线]
        ST44 --> ST47[subtask_47<br/>调用统计反馈]
    end

    style PHASE1 fill:#e74c3c,color:#fff
    style ST41 fill:#2ecc71,color:#fff
    style ST42 fill:#2ecc71,color:#fff
    style ST43 fill:#2ecc71,color:#fff
    style ST44 fill:#2ecc71,color:#fff
    style ST45 fill:#f39c12,color:#fff
    style ST46 fill:#2ecc71,color:#fff
    style ST47 fill:#f39c12,color:#fff
```

> 绿色 = P1 | 橙色 = P2

## MVP 关键路径

```
subtask_06 (私有化部署)
  --> subtask_07 (环境稳定性)
  --> subtask_01/02/03/04 (安全底座，可并行)
  --> subtask_31/32/33 (稳定性基础，可并行)
```

可并行任务组：
- **安全组**：subtask_01, 02, 03, 04 互不依赖
- **稳定性基础组**：subtask_31, 32, 33 互不依赖
- **安全+稳定性组**可与安全组同步推进

## 文档使用说明

每个子文档设计为**自包含**，在独立 session 中打开时：
1. 阅读文档即可了解任务背景、范围、验收标准
2. 「相关源码」章节列出了需要阅读/修改的关键文件
3. 「技术调研要点」列出了进入开发前需要回答的问题
4. 「实现思路」和「测试验证」在 session 中讨论后填充
5. 每个文档对应一个 git branch，按 `feature/zmn-subtask-{ID}-{slug}` 命名

## 参考文档

- 啄木鸟 Claw｜产品战略与边界定义 V1.docx
- 啄木鸟 Claw｜Step 2 业务需求任务拆解 V2.2.docx
