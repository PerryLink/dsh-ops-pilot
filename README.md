# dsh-ops-pilot

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 只读优先 Docker / Kubernetes / SSH SRE 诊断插件
<!-- /automd:compat -->

## 简介

`dsh-ops-pilot`是面向 Docker、Compose、Kubernetes 与 SSH 的 DeepSeek Harness 只读优先 SRE 诊断与受控运维插件。插件原生支持 Windows Docker 命名管道 `//./pipe/docker_engine`，内置 Kubernetes 命名空间白名单、日志行数/字节双上限自动脱敏、三层只读防绕过保护以及经 `dsh-keyseam` 注入凭据与 Fail-Closed `ctx.approval` 的受控执行入口。

> **使用前说明（无独立界面 / 无斜杠命令）**：本插件通过模型工具工作，凭据由 `dsh-keyseam` 注入。默认 `readOnly: true` 仅暴露 6 个只读诊断工具并隐藏 `ops_exec_guarded`，K8s 命名空间白名单默认仅放行 `["default"]`；无论是否开启写模式，均硬拦截 `kubectl exec/delete/apply`、`docker run --privileged` 及 SSH 管道/重定向绕过。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-ops-pilot
# 将 <name> 替换为 desktop 或 web
```

2. 在 Profile 中挂载 `cordis.patch.yml`（默认 `readOnly: true`）：

```yaml
- insert:
    - id: perrylink-ops-pilot
      name: 'dsh-ops-pilot'
      config:
        enabled: true
        readOnly: true
        allowedNamespaces:
          - default
        maxLogLines: 200
        maxSummaryBytes: 8192
```

3. **装完后第一句试试**：`列出当前可用的 Docker/K8s/SSH 运维目标并查看默认命名空间最近的异常事件`（调用 `ops_list_targets`、`ops_k8s_events` 等只读诊断工具）。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **Windows 原生兼容**：自动兼容 Windows Docker 命名管道 `//./pipe/docker_engine` 与类 Unix Socket。
- **三层只读防绕过**：默认隐藏 `ops_exec_guarded`；在 Handler 与 `tools/pre-execute` 层严禁 `kubectl exec/delete/apply`、`docker run --privileged` 以及 SSH 管道/重定向绕过。
- **命名空间白名单与日志双上限脱敏**：通过 `allowedNamespaces` 锁定可查询的 K8s 命名空间；`ops_tail_logs` 强制执行 `maxLogLines` 与字节双上限并对敏感字段脱敏。
- **零明文凭据注入**：SSH 与集群认证统一由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧注入。

## 工作原理

1. 诊断请求先经命名空间白名单、命令防绕过词法校验与 `tools/pre-execute` 钩子复核。
2. 只读工具通过 Docker 管道/Socket、K8s 只读查询或 `dsh-keyseam` 注入凭据的受限 SSH 通道采集状态与日志，并按 `maxLogLines` / `maxSummaryBytes` 截断与脱敏。
3. 仅当显式设置 `readOnly: false` 时暴露 `ops_exec_guarded`，且每次执行均强制触发 Fail-Closed `ctx.approval`。

## 命令、工具与界面

插件共定义 7 个工具（`readOnly: true` 时默认暴露 6 个只读工具），无独立 Web UI 或 CLI 子命令：

| 工具名 | 默认可见性 | 用途 |
| :--- | :--- | :--- |
| `ops_list_targets` | 暴露（只读） | 列出 Docker、Compose、K8s 与 SSH 诊断目标 |
| `ops_inspect_container` | 暴露（只读） | 查看容器状态与脱敏配置信息 |
| `ops_tail_logs` | 暴露（只读） | 带行数/字节上限与脱敏的日志拉取 |
| `ops_k8s_get` | 暴露（只读） | 在白名单命名空间内查询 K8s 资源 |
| `ops_k8s_events` | 暴露（只读） | 查询 K8s 命名空间告警与事件 |
| `ops_ssh_readonly` | 暴露（只读） | 执行受限只读 SSH 诊断命令 |
| `ops_exec_guarded` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 的受控运维执行 |

## 配置

常用配置项：`enabled`、`readOnly`（默认 `true`）、`allowedNamespaces`（默认 `["default"]`）、`maxLogLines`（默认 `200`）、`maxSummaryBytes`（默认 `8192`）。

完整配置与工具参考见 [配置与工具参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **声明权限**：`ops:docker-readonly`、`ops:k8s-readonly`、`ops:ssh-readonly`、`credentials:secret-seam`、`approval:ops-exec`。
- **高危命令硬拦截**：严禁 `kubectl exec/delete/apply`、`docker run --privileged` 及 SSH 管道/重定向拼接。
- **上下文预算保护**：日志与状态摘要受 `maxLogLines` 与 `maxSummaryBytes` 约束，避免海量日志撑爆模型上下文。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **按环境收窄 K8s 范围**：在生产环境仅将只读诊断命名空间加入 `allowedNamespaces`，并保持 `readOnly: true`。
- **配合变更与供应链插件**：与 `dsh-iac`、`dsh-sbom` 组合，覆盖发布前基础设施评审与发布后线上诊断。

## FAQ

**在 Windows 上连接本地 Docker Desktop 需要额外配置路径吗？**
不需要，插件自动识别并兼容 Windows Docker 命名管道 `//./pipe/docker_engine`。

**`ops_ssh_readonly` 支持执行带 `|` 或 `>` 的复合命令吗？**
不支持。为防止只读命令被拼接为写操作或数据外泄，所有 SSH 管道与重定向均会被直接拦截。

## 生态与互操作

`dsh-ops-pilot` 属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，与 `dsh-keyseam`、`dsh-iac`、`dsh-sbom` 及 `dsh-policylens` 协同构建云原生治理工具链。

## 开发与许可证

本地全量验证（类型检查、单元测试与 G1–G8 静态门禁）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
