<div align="center">

# dsh-ops-pilot

**DSH 向けコンテナ・クラスタ読み取り専用運用コパイロット（Docker / Compose / Kubernetes / SSH）：ログ自動マスク、Namespace 分離、Fail-Closed 承認付き制御実行**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特長

- **マルチランタイム読み取り専用点検**：Docker（Windows `//./pipe/docker_engine` を含む）、Docker Compose、Kubernetes、SSH の対象検出と状態確認を一元化。
- **3 層デフォルト読み取り専用**：既定で `readOnly: true` とし読み取り専用 6 ツールのみ公開。`ops_exec_guarded` は非表示で、書き込みモード有効化後も Fail-Closed `ctx.approval` が必須。
- **Namespace 分離と危険コマンドの強制遮断**：Kubernetes 参照は `allowedNamespaces` 内に限定。制御実行モードでも `kubectl exec/delete/apply` と `docker run --privileged` を恒久的に遮断。
- **ログ上限と自動マスク**：`ops_tail_logs` は `maxLogLines` と `maxSummaryBytes`（`8192` バイト）の上限および機密自動マスクを適用。SSH 読み取りは `dsh-keyseam` 経由でパイプとリダイレクトを禁止。

## クイックスタート

DSH プロファイルにプラグインを追加します。

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

インストール後すぐに、読み取り専用モードで `ops_list_targets`、`ops_inspect_container`、`ops_tail_logs` を利用できます。

## 組み込みツール

| ツール | 既定（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `ops_list_targets` | 公開（読み取り専用） | Docker（Windows 名前付きパイプ含む）、Compose、Kubernetes、SSH 対象を一覧表示。 |
| `ops_inspect_container` | 公開（読み取り専用） | コンテナ状態、ポートマッピング、リソース使用量、マスク済み設定メタデータを確認。 |
| `ops_tail_logs` | 公開（読み取り専用） | `maxLogLines` と `maxSummaryBytes` 制限および自動マスク付きでログを取得。 |
| `ops_k8s_get` | 公開（読み取り専用） | `allowedNamespaces` 内の Kubernetes リソースを読み取り専用で取得。 |
| `ops_k8s_events` | 公開（読み取り専用） | 許可された Namespace の Kubernetes 警告・スケジューリングイベントを取得。 |
| `ops_ssh_readonly` | 公開（読み取り専用） | `dsh-keyseam` 経由で読み取り専用 SSH 診断を実行（パイプ・リダイレクト禁止）。 |
| `ops_exec_guarded` | 非表示（書き込みモード + 承認） | `readOnly: false` と Fail-Closed `ctx.approval` が必要。`kubectl exec/delete/apply` や `docker run --privileged` は引き続き強制遮断。 |

## 設定

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-ops-pilot` プラグインの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | 3 層読み取り専用スイッチ。`true` の場合は読み取り専用 6 ツールのみ公開。 |
| `allowedNamespaces` | `string[]` | `["default"]` | 参照を許可する Kubernetes Namespace の許可リスト。 |
| `maxLogLines` | `number` | `200` | `ops_tail_logs` 1 回の呼び出しで返す最大ログ行数。 |
| `maxSummaryBytes` | `number` | `8192` | モデルに返す要約の最大バイト上限（G8）。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **平文認証情報ゼロとシェル衛生**：SSH 鍵と認証情報は `dsh-keyseam` によりホスト側で分離管理され、読み取り専用 SSH はパイプ・リダイレクト・コマンド連結を拒否します。
- **Fail-Closed 承認と不可避ガードレール**：承認が拒否または利用不可の場合は `ops_exec_guarded` を即座に中断し、破壊的クラスタ操作や特権コンテナ起動はコードレベルで恒久遮断します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、単体テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [LICENSE](LICENSE) を参照してください。
