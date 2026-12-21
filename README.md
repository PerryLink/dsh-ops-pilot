# dsh-ops-pilot（容器 / K8s / SSH 诊断与受控运维）

> **npm 包名**：`dsh-ops-pilot` · **Cordis Row ID**：`perrylink-ops-pilot` · **Wave 3 (P2)**

## 能力边界与安全模型
- 专注 Docker / Compose / Kubernetes / SSH SRE 诊断（区别于基础 Shell/文件操作插件）。
- **Windows 一等公民（G7）**：自动兼容 Windows Docker 命名管道 `//./pipe/docker_engine`。
- **三层只读防绕过（G5）**：默认隐藏 `ops_exec_guarded`；严禁 `kubectl exec/delete/apply`、`docker run --privileged` 及 SSH 管道/重定向绕过；日志强制行数/字节双上限并脱敏。

## 工具清单（6 默认只读 + 1 可选审批写入口）
`ops_list_targets` · `ops_inspect_container` · `ops_tail_logs` · `ops_k8s_get` · `ops_k8s_events` · `ops_ssh_readonly` · `ops_exec_guarded`
