# dsh-ops-pilot 截图分镜与采集计划（Screenshot Storyboard）

> 状态：待真实采集（未生成 1440×900 实拍图前，严禁在 11 语 README 中嵌入占位 `<img>`）。
> 采集落盘目录：`C:\dshcap\dsh-ops-pilot\`（脱敏复核后再拷贝至 `docs/assets/` 并统一回填 11 语 README）。

## 统一视觉规范

- 画布尺寸：`1440×900` PNG，与 DSH 0.4.x 官方控制台主题一致。
- 脱敏要求：严禁出现真实生产集群 IP、私钥、Kubeconfig 或业务日志敏感信息；统一使用本地测试容器与合成命名空间。

## 分镜清单

| 编号 | 目标文件名 | 场景与画面焦点 | 预期传达卖点 |
| --- | --- | --- | --- |
| Shot 1 | `ops-pilot-readonly-triage.png` | `ops_list_targets` + `ops_tail_logs` 脱敏双上限日志卡片（含 `//./pipe/docker_engine` 与 `allowedNamespaces` 状态） | 展示多端只读诊断与日志脱敏限流 |
| Shot 2 | `ops-pilot-guard-block.png` | 尝试高危命令时触发的三层防绕过拦截与 `ops_exec_guarded` Fail-Closed 审批提示 | 展示硬拦截危险命令与受控运维边界 |
