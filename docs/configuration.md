# dsh-ops-pilot 配置与工具参考

本文件收录 `dsh-ops-pilot`（Cordis Row ID：`perrylink-ops-pilot`）的完整配置项、安全边界与 7 个工具说明。

## 插件配置（`cordis.patch.yml`）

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

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | 是否启用本插件。 |
| `readOnly` | `boolean` | `true` | 三层只读防绕过保护。为 `true` 时隐藏 `ops_exec_guarded`，仅暴露 6 个只读诊断工具。 |
| `allowedNamespaces` | `string[]` | `["default"]` | 允许访问的 Kubernetes 命名空间白名单。 |
| `maxLogLines` | `number` | `200` | `ops_tail_logs` 单次拉取日志的最大行数上限，并与字节上限双重截断脱敏。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限（G8）。 |

## 工具清单（6 默认只读 + 1 可选审批写入口）

| 工具名 | 默认可见性（`readOnly: true`） | 说明 |
| :--- | :--- | :--- |
| `ops_list_targets` | 暴露（只读） | 列出已配置的 Docker（含 Windows `//./pipe/docker_engine`）、Compose、Kubernetes 与 SSH 诊断目标。 |
| `ops_inspect_container` | 暴露（只读） | 查看容器运行状态、端口映射、资源占用与脱敏后的配置元数据。 |
| `ops_tail_logs` | 暴露（只读） | 受 `maxLogLines` 与字节双上限约束并自动脱敏地拉取容器/Pod 日志。 |
| `ops_k8s_get` | 暴露（只读） | 在 `allowedNamespaces` 白名单内查询 Kubernetes 只读资源状态。 |
| `ops_k8s_events` | 暴露（只读） | 查询命名空间内的 Kubernetes 告警与调度事件。 |
| `ops_ssh_readonly` | 暴露（只读） | 经 `dsh-keyseam` 注入凭据执行只读 SSH 诊断命令，严禁管道与重定向绕过。 |
| `ops_exec_guarded` | 隐藏（写模式 + 审批） | 受控运维执行入口；须开启 `readOnly: false` 并经 Fail-Closed `ctx.approval`，仍硬拦截 `kubectl exec/delete/apply` 与 `docker run --privileged`。 |
