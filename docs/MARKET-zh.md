# 容器 / K8s / SSH 受控运维诊断（dsh-ops-pilot）

`dsh-ops-pilot` 是面向 Digital Staff Hub（DSH）的**只读优先 SRE 诊断助手**（Cordis ID `perrylink-ops-pilot`），统一覆盖 Docker、Compose、Kubernetes 与 SSH 排查。它内置 Windows Docker 命名管道支持、K8s 命名空间白名单、日志脱敏双上限与三层命令防绕过护栏，防止排障误触破坏性操作。

## 核心能力

- **三层只读防绕过**：默认 `readOnly: true` 仅暴露 6 个只读诊断工具并隐藏 `ops_exec_guarded`；即使开启写模式并走 Fail-Closed `ctx.approval`，仍硬拦截 `kubectl exec/delete/apply` 与 `docker run --privileged`。
- **Windows 命名管道与 K8s 白名单**：原生支持 Windows Docker `//./pipe/docker_engine`，并通过 `allowedNamespaces`（默认 `["default"]`）严控 Kubernetes 访问范围。
- **日志脱敏双上限**：`ops_tail_logs` 受 `maxLogLines`（默认 `200` 行）与 `maxSummaryBytes`（默认 `8192` 字节）双重截断并自动脱敏。
- **零明文 SSH 凭据**：`ops_ssh_readonly` 通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入凭据，严禁管道与重定向绕过。

## 适用场景

- 运维、SRE 与后端工程师在 DSH 内统一排查容器状态、K8s 事件与远程只读主机指标。
- 严格禁止 Agent 擅自执行高危容器或集群变更指令的生产/预发排查环境。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

安装后即可在默认只读模式下使用 `ops_list_targets`、`ops_inspect_container`、`ops_tail_logs`、`ops_k8s_get`、`ops_k8s_events` 与 `ops_ssh_readonly`。
