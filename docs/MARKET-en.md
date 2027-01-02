# Ops Pilot (dsh-ops-pilot)

`dsh-ops-pilot` is a **read-only-first Docker, Compose, Kubernetes, and SSH SRE diagnostics pilot** for Digital Staff Hub (DSH), registered under Cordis ID `perrylink-ops-pilot`. It combines Windows Named Pipe support, Kubernetes namespace allowlists, masked log caps, and 3-layer command anti-bypass guardrails.

## Key Capabilities

- **3-Layer Read-Only Anti-Bypass**: Defaults to `readOnly: true`, exposing only 6 read-only diagnostic tools and hiding `ops_exec_guarded`. Even in write mode with Fail-Closed `ctx.approval`, destructive commands such as `kubectl exec/delete/apply` and `docker run --privileged` remain hard-blocked.
- **Windows Named Pipe & K8s Allowlist**: Supports Windows `//./pipe/docker_engine` natively and restricts Kubernetes access via `allowedNamespaces` (`["default"]` by default).
- **Masked Dual-Cap Logs**: `ops_tail_logs` enforces both `maxLogLines` (`200`) and `maxSummaryBytes` (`8192`) with automatic redaction.
- **Zero-Plaintext SSH Diagnostics**: `ops_ssh_readonly` injects credentials via `dsh-keyseam` (`perrylinkSecret`) while blocking shell pipes and redirections.

## Ideal For

- SRE, DevOps, and backend engineers triaging containers, Kubernetes events, and SSH hosts from DSH safely.
- Environments enforcing strict read-only defaults and hard blocks on destructive cluster/container actions.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Start immediately in read-only mode with `ops_list_targets`, `ops_inspect_container`, `ops_tail_logs`, `ops_k8s_get`, `ops_k8s_events`, and `ops_ssh_readonly`.
