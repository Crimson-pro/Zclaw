# subtask_06 OpenClaw 私有化部署改造

| 属性 | 值 |
|---|---|
| Task ID | subtask_06 |
| 主线 | B. 平台改造 |
| 优先级 | P0 |
| Git Branch | `feature/zmn-subtask-06-private-deployment` |
| 状态 | 待开发 |
| 依赖 | 无（关键起始点） |
| 被依赖 | subtask_01, 02, 03, 04, 07, 31, 32, 33 (几乎所有其他任务) |

## 1. 背景与目标

### 为什么要做

这是整个项目的**关键起始点**。所有安全治理、稳定性、业务场景的改造都建立在平台能在企业环境中正常运行的基础之上。

OpenClaw 原生设计面向个人用户，默认依赖：
- 公网模型 API（OpenAI、Anthropic 等）
- 外部服务（Tailscale 网络、Clawhub 市场、Sparkle 更新）
- macOS 为主的运行环境

企业私有化部署需要：
- **内网隔离运行**：不依赖任何外部公网服务
- **Linux 服务器部署**：企业服务器环境，非 macOS
- **可重复部署**：标准化的部署流程和配置

### 目标

完成 OpenClaw 的私有化部署改造，使平台**可在企业内网环境中独立运行**。

## 2. 范围与验收标准

### 做什么

- 剥离/替换对外部公网服务的硬依赖
- 适配企业 Linux 服务器环境
- 编写私有化部署配置模板
- 网关启动流程改造（去除公网检测、外部服务发现）
- 基础健康检查机制

### 不做什么

- 不做容器化/K8s 部署（先跑裸机）
- 不做多节点集群部署（先单节点）
- 不做自动化部署脚本（先手动部署验证）

### 验收标准

- **平台可在企业环境中独立运行**
- 平台启动后不向任何外部公网地址发送请求
- 网关健康检查通过
- 基础 Agent 对话功能可用

## 3. 相关源码

| 文件 | 作用 | 关注点 |
|---|---|---|
| `src/gateway/boot.ts` | 网关启动流程 | 启动时的外部依赖检测和初始化流程 |
| `src/gateway/server.ts` | 网关服务器实现 | WebSocket/HTTP RPC 服务，绑定地址配置 |
| `src/config/io.ts` | 配置文件 I/O | 配置文件路径和加载逻辑 |
| `src/config/validation.ts` | 配置验证 | 配置合法性校验 |
| `src/daemon/` | 守护程序管理（20+文件） | macOS launchd 依赖需要替换为 systemd |
| `src/daemon/launchd.ts` | macOS launchd 集成 | 需要适配 Linux systemd |
| `src/daemon/constants.ts` | 守护程序常量 | 路径和环境常量 |
| `src/gateway/config-reload.ts` | 配置热重载 | chokidar 文件监控机制 |
| `src/gateway/config-reload-plan.ts` | 重载策略 | off/restart/hot/hybrid 模式 |

## 4. 技术调研要点

1. **外部依赖盘点**：梳理所有硬编码的外部 URL/服务调用，包括：Tailscale、Clawhub、Sparkle 更新、mDNS/Bonjour、公网模型 API 等。
2. **Linux 适配差距**：当前代码中有多少 macOS 特定逻辑（launchd、Keychain、系统路径）？Linux 下需要什么替代方案？
3. **最小启动依赖**：网关启动的最小必要条件是什么？哪些初始化步骤可以跳过或替换？
4. **网络隔离验证**：如何验证部署后确实没有外部网络请求？是否需要网络抓包测试？
5. **企业基础设施**：目标部署环境的 OS 版本、Node.js 版本、网络策略是什么？

## 5. 实现思路（待填充）

> 此节在对应 session 中讨论技术方案后填充。

## 6. 测试验证（待填充）

> 此节在对应 session 中讨论后填充。
