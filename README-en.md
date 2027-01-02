<div align="center">

# dsh-ops-pilot

**Read-only container & cluster troubleshooting copilot (Docker / Compose / Kubernetes / SSH) for DSH: redacted log tailing, namespace isolation, and Fail-Closed guarded execution**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Multi-Runtime Read-Only Inspection**: Covers Docker (including Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes, and SSH target discovery and health checks.
- **3-Layer Read-Only Default**: Defaults to `readOnly: true`, exposing only 6 read-only diagnostic tools; `ops_exec_guarded` remains hidden until write mode is enabled and still requires Fail-Closed `ctx.approval`.
- **Namespace Isolation & Hard Command Blocks**: Kubernetes reads are restricted to `allowedNamespaces`; even in guarded execution mode, `kubectl exec/delete/apply` and `docker run --privileged` are permanently blocked.
- **Bounded Redacted Logs & Secret Isolation**: `ops_tail_logs` enforces `maxLogLines` and `maxSummaryBytes` (`8192` bytes) with automatic secret redaction, while read-only SSH uses `dsh-keyseam` and blocks pipes and redirections.

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Start immediately in read-only mode using `ops_list_targets`, `ops_inspect_container`, and `ops_tail_logs`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `ops_list_targets` | Exposed (read-only) | List Docker (including Windows named pipe), Compose, Kubernetes, and SSH targets. |
| `ops_inspect_container` | Exposed (read-only) | Inspect container status, port mappings, resource usage, and masked config metadata. |
| `ops_tail_logs` | Exposed (read-only) | Tail service logs bounded by `maxLogLines` and `maxSummaryBytes` with auto-redaction. |
| `ops_k8s_get` | Exposed (read-only) | Query read-only Kubernetes resources within `allowedNamespaces`. |
| `ops_k8s_events` | Exposed (read-only) | Retrieve Kubernetes alerts and scheduling events in allowed namespaces. |
| `ops_ssh_readonly` | Exposed (read-only) | Run read-only SSH diagnostics via `dsh-keyseam`, blocking pipes and redirections. |
| `ops_exec_guarded` | Hidden (write mode + approval) | Requires `readOnly: false` and Fail-Closed `ctx.approval`; still hard-blocks `kubectl exec/delete/apply` and `docker run --privileged`. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the `dsh-ops-pilot` plugin. |
| `readOnly` | `boolean` | `true` | 3-layer read-only default; exposes only the 6 read-only tools when `true`. |
| `allowedNamespaces` | `string[]` | `["default"]` | Allowlist of Kubernetes namespaces permitted for inspection. |
| `maxLogLines` | `number` | `200` | Maximum number of log lines returned per `ops_tail_logs` call. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for tool summaries returned to the model (G8). |

See [docs/configuration.md](docs/configuration.md) for full details.

## Ecosystem & Security Boundary

- **Zero-Plaintext Credentials & Shell Hygiene**: SSH keys and host auth stay isolated host-side via `dsh-keyseam`; read-only SSH rejects pipes, redirections, and chained shell commands.
- **Fail-Closed Approval & Hard Guardrails**: Any unavailable or rejected approval immediately aborts `ops_exec_guarded`, and destructive cluster or privileged container commands remain hard-blocked in code.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
