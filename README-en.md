# dsh-ops-pilot

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Read-only-first Docker / Kubernetes / SSH SRE diagnostics pilot
<!-- automd:compat -->

## Overview

`dsh-ops-pilot` (Cordis Row ID: `perrylink-ops-pilot`) is a read-only-first SRE diagnostics and guarded operations plugin for Docker, Compose, Kubernetes, and SSH in DeepSeek Harness. It supports Windows Docker Named Pipe `//./pipe/docker_engine` out of the box, enforces Kubernetes namespace allowlists, caps and masks container logs, injects credentials via `dsh-keyseam`, and protects guarded execution behind 3-layer anti-bypass rules and Fail-Closed `ctx.approval`.

> **Operations Safety Boundary Notice**: Defaults to `readOnly: true`, exposing only 6 read-only diagnostic tools while hiding `ops_exec_guarded`. Regardless of mode, `kubectl exec/delete/apply`, `docker run --privileged`, and SSH pipe/redirection bypasses are strictly blocked.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <profile> add dsh-ops-pilot
```

2. Mount `cordis.patch.yml` in your profile (defaults to `readOnly: true`):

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

3. Use `ops_list_targets` to enumerate configured Docker/K8s/SSH targets, then inspect incidents with `ops_inspect_container`, `ops_tail_logs`, `ops_k8s_get`, `ops_k8s_events`, and `ops_ssh_readonly`.

## Core Capabilities

- **Windows first-class support (G7)**: Automatically handles Windows Docker Named Pipe `//./pipe/docker_engine` alongside Unix sockets.
- **Three-layer read-only anti-bypass (G5)**: Hides `ops_exec_guarded` by default and blocks `kubectl exec/delete/apply`, `docker run --privileged`, and SSH pipes/redirections at both handler and `tools/pre-execute` layers.
- **Namespace allowlists & masked log caps**: Restricts Kubernetes queries to `allowedNamespaces` and enforces both `maxLogLines` and byte caps with secret redaction in `ops_tail_logs`.
- **Host-side credential injection**: Uses `dsh-keyseam` (`perrylinkSecret`) for SSH and cluster credentials without plaintext exposure.

## How It Works

1. Incoming diagnostic calls pass namespace allowlist checks, anti-bypass lexical validation, and `tools/pre-execute` hooks.
2. Read-only tools query Docker pipes/sockets, Kubernetes read APIs, or restricted SSH channels with `dsh-keyseam` auth, masking secrets and bounding output to `maxLogLines` and `maxSummaryBytes`.
3. `ops_exec_guarded` is exposed only when `readOnly: false` and still requires Fail-Closed `ctx.approval` for every invocation.

## Commands, Tools & UI

This plugin defines 7 tools (6 read-only exposed by default under `readOnly: true`) and provides no standalone web UI or CLI subcommands:

| Tool | Default Visibility | Purpose |
| :--- | :--- | :--- |
| `ops_list_targets` | Exposed (read-only) | List configured Docker, Compose, K8s, and SSH targets |
| `ops_inspect_container` | Exposed (read-only) | Inspect container state and redacted configuration metadata |
| `ops_tail_logs` | Exposed (read-only) | Fetch masked container/pod logs within line and byte caps |
| `ops_k8s_get` | Exposed (read-only) | Query Kubernetes resources within `allowedNamespaces` |
| `ops_k8s_events` | Exposed (read-only) | Inspect Kubernetes warning and scheduling events |
| `ops_ssh_readonly` | Exposed (read-only) | Run restricted read-only SSH diagnostics (no pipes/redirections) |
| `ops_exec_guarded` | Hidden (write + approval) | Execute guarded operations behind Fail-Closed `ctx.approval` |

## Configuration

Key options: `enabled`, `readOnly` (default `true`), `allowedNamespaces` (default `["default"]`), `maxLogLines` (default `200`), and `maxSummaryBytes` (default `8192`).

See [Configuration & Tool Reference](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Declared permissions**: `ops:docker-readonly`, `ops:k8s-readonly`, `ops:ssh-readonly`, `credentials:secret-seam`, `approval:ops-exec`.
- **Hard command blocks**: Always blocks `kubectl exec/delete/apply`, `docker run --privileged`, and SSH pipe/redirection chaining.
- **Context budget protection**: Output is bounded by `maxLogLines` and `maxSummaryBytes` to prevent log floods from exhausting model context.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Tighten production namespaces**: Restrict `allowedNamespaces` to non-sensitive diagnostic namespaces and keep `readOnly: true` in production profiles.
- **Combine with pre-release governance**: Pair with `dsh-iac` and `dsh-sbom` to cover both pre-deploy plan reviews and live SRE triage.

## FAQ

**Does Windows Docker Desktop require custom socket configuration?**
No—`dsh-ops-pilot` detects and connects to the Windows Docker Named Pipe `//./pipe/docker_engine` automatically.

**Can `ops_ssh_readonly` run compound commands with `|` or `>`?**
No. Pipes and redirections are explicitly blocked to prevent read-only diagnostics from being chained into mutations or exfiltration.

## Ecosystem & Interoperability

`dsh-ops-pilot` is part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family alongside `dsh-keyseam`, `dsh-iac`, `dsh-sbom`, and `dsh-policylens`.

## Development & License

Run the full local verification suite (typecheck, tests, and G1–G8 static gate):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
