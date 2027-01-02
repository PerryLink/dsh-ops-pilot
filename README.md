<div align="center">

# dsh-ops-pilot

**面向 DSH 的容器与集群只读运维排障副驾（Docker / Compose / Kubernetes / SSH）：日志脱敏截断、命名空间隔离与 Fail-Closed 受控执行**

> 适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **多运行时只读巡检**：统一覆盖 Docker（含 Windows `//./pipe/docker_engine`）、Docker Compose、Kubernetes 与 SSH 目标发现及状态检查。
- **三层默认只读边界**：默认 `readOnly: true`，仅暴露 6 个只读排障工具；高危写操作工具 `ops_exec_guarded` 默认隐藏，开启写模式后仍强制走 Fail-Closed `ctx.approval` 审批。
- **命名空间隔离与高危命令硬拦截**：Kubernetes 查询严格限定在 `allowedNamespaces` 白名单内；即使进入受控执行模式，仍硬拦截 `kubectl exec/delete/apply` 与 `docker run --privileged`。
- **日志行/字节双限与自动脱敏**：`ops_tail_logs` 受 `maxLogLines` 与 `maxSummaryBytes`（`8192` 字节）双预算控制并自动脱敏敏感凭证，SSH 只读通道依托 `dsh-keyseam` 凭据隔离并禁止管道与重定向。

## 快速开始

将插件安装到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

安装后即可在默认只读模式下使用 `ops_list_targets`、`ops_inspect_container`、`ops_tail_logs` 等只读排障工具。

## 内置工具

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `ops_list_targets` | 默认暴露（只读） | 枚举 Docker（含 Windows 命名管道）、Compose、Kubernetes 与 SSH 运维目标。 |
| `ops_inspect_container` | 默认暴露（只读） | 查看容器运行状态、端口映射、资源占用与脱敏后的配置元数据。 |
| `ops_tail_logs` | 默认暴露（只读） | 拉取容器或服务日志，受 `maxLogLines` 与 `maxSummaryBytes` 限制并自动脱敏。 |
| `ops_k8s_get` | 默认暴露（只读） | 在 `allowedNamespaces` 白名单内只读查询 Kubernetes 资源状态。 |
| `ops_k8s_events` | 默认暴露（只读） | 获取允许命名空间内的 Kubernetes 告警与调度事件。 |
| `ops_ssh_readonly` | 默认暴露（只读） | 通过 `dsh-keyseam` 执行只读 SSH 巡检命令，禁止管道与重定向。 |
| `ops_exec_guarded` | 默认隐藏（写模式 + 审批） | 需 `readOnly: false` 与 Fail-Closed `ctx.approval`，仍硬拦截 `kubectl exec/delete/apply` 与 `docker run --privileged`。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 启用或停用 `dsh-ops-pilot` 插件。 |
| `readOnly` | `boolean` | `true` | 默认三层只读开关；为 `true` 时仅暴露 6 个只读排障工具。 |
| `allowedNamespaces` | `string[]` | `["default"]` | 允许访问的 Kubernetes 命名空间白名单。 |
| `maxLogLines` | `number` | `200` | `ops_tail_logs` 单次返回的最大日志行数。 |
| `maxSummaryBytes` | `number` | `8192` | 返回给模型的摘要最大字节预算（G8）。 |

完整配置与部署说明见 [docs/configuration.md](docs/configuration.md)。

## 生态集成与安全边界

- **零明文凭据与命令收口**：SSH 私钥与主机连接信息由 `dsh-keyseam` 宿主侧隔离托管；只读 SSH 拒绝管道、重定向及链式命令拼接。
- **Fail-Closed 审批与不可绕过护栏**：任何审批不可用或被拒将直接中止 `ops_exec_guarded`；高危集群破坏与特权容器启动指令在代码层永久封禁。

## 开发与许可

```bash
pnpm run check
```

运行类型检查、构建、单元测试、`G1–G8` 安全门禁及 11 语 README 同步校验。市场介绍见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可条款见 [LICENSE](LICENSE)。
