<div align="center">

# dsh-ops-pilot

**面向 DSH 的容器與叢集唯讀維運排障副駕（Docker / Compose / Kubernetes / SSH）：日誌脫敏截斷、命名空間隔離與 Fail-Closed 受控執行**

> 適配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **多執行時期唯讀巡檢**：統一涵蓋 Docker（含 Windows `//./pipe/docker_engine`）、Docker Compose、Kubernetes 與 SSH 目標探索與狀態檢查。
- **三層預設唯讀邊界**：預設 `readOnly: true`，僅暴露 6 個唯讀排障工具；高風險寫入工具 `ops_exec_guarded` 預設隱藏，開啟寫入模式後仍強制經過 Fail-Closed `ctx.approval` 審批。
- **命名空間隔離與高危指令硬攔截**：Kubernetes 查詢嚴格限定於 `allowedNamespaces` 白名單內；即使進入受控執行模式，仍硬攔截 `kubectl exec/delete/apply` 與 `docker run --privileged`。
- **日誌行/位元組雙限與自動脫敏**：`ops_tail_logs` 受 `maxLogLines` 與 `maxSummaryBytes`（`8192` 位元組）雙預算控制並自動脫敏敏感憑證，SSH 唯讀通道依託 `dsh-keyseam` 隔離憑證且禁止管線與重導向。

## 快速開始

將外掛安裝到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

安裝後即可在預設唯讀模式下使用 `ops_list_targets`、`ops_inspect_container`、`ops_tail_logs` 等唯讀排障工具。

## 內建工具

| 工具 | 預設可見性（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `ops_list_targets` | 預設暴露（唯讀） | 列舉 Docker（含 Windows 命名管線）、Compose、Kubernetes 與 SSH 維運目標。 |
| `ops_inspect_container` | 預設暴露（唯讀） | 檢視容器執行狀態、連接埠對應、資源使用與脫敏後的設定中繼資料。 |
| `ops_tail_logs` | 預設暴露（唯讀） | 擷取容器或服務日誌，受 `maxLogLines` 與 `maxSummaryBytes` 限制並自動脫敏。 |
| `ops_k8s_get` | 預設暴露（唯讀） | 於 `allowedNamespaces` 白名單內唯讀查詢 Kubernetes 資源狀態。 |
| `ops_k8s_events` | 預設暴露（唯讀） | 取得允許命名空間內的 Kubernetes 告警與排程事件。 |
| `ops_ssh_readonly` | 預設暴露（唯讀） | 透過 `dsh-keyseam` 執行唯讀 SSH 巡檢指令，禁止管線與重導向。 |
| `ops_exec_guarded` | 預設隱藏（寫入模式 + 審批） | 需 `readOnly: false` 與 Fail-Closed `ctx.approval`，仍硬攔截 `kubectl exec/delete/apply` 與 `docker run --privileged`。 |

## 配置說明

| 鍵 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 啟用或停用 `dsh-ops-pilot` 外掛。 |
| `readOnly` | `boolean` | `true` | 預設三層唯讀開關；為 `true` 時僅暴露 6 個唯讀排障工具。 |
| `allowedNamespaces` | `string[]` | `["default"]` | 允許存取的 Kubernetes 命名空間白名單。 |
| `maxLogLines` | `number` | `200` | `ops_tail_logs` 單次回傳的最大日誌行數。 |
| `maxSummaryBytes` | `number` | `8192` | 回傳給模型的摘要最大位元組預算（G8）。 |

完整設定與部署說明請見 [docs/configuration.md](docs/configuration.md)。

## 生態整合與安全邊界

- **零明文憑證與指令收斂**：SSH 私鑰與主機連線資訊由 `dsh-keyseam` 宿主端隔離託管；唯讀 SSH 拒絕管線、重導向及鏈式指令拼接。
- **Fail-Closed 審批與不可繞過護欄**：任何審批不可用或遭拒將立即中止 `ops_exec_guarded`；高危叢集破壞與特權容器啟動指令於程式碼層永久封禁。

## 開發與授權

```bash
pnpm run check
```

執行型別檢查、建置、單元測試、`G1–G8` 安全門禁及 11 語 README 同步檢核。市場介紹見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
