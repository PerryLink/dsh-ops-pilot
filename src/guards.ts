import { OpsPilotError, type ApprovalGate } from './contracts.js'

const SSH_READONLY_ALLOWLIST = new Set(['uptime', 'df', 'free', 'uname', 'ps', 'ls', 'cat', 'head', 'tail', 'ss', 'journalctl'])
const FORBIDDEN_SHELL_META = /[;&|><`\r\n]|\$\(/
const FORBIDDEN_DOCKER_OR_K8S = /\b(kubectl\s+(exec|delete|apply|patch|edit|replace|scale|cordon|drain)|docker\s+(run\b.*--privileged|rm|rmi|kill|exec|system\s+prune))\b/i

export function resolveDockerEndpoint(platform: NodeJS.Platform = process.platform): string {
  return platform === 'win32' ? '//./pipe/docker_engine' : '/var/run/docker.sock'
}

export function assertNamespaceAllowed(namespace: string, allowedNamespaces: readonly string[]): string {
  const ns = namespace.trim()
  if (!ns || !allowedNamespaces.includes(ns)) {
    throw new OpsPilotError('E_OPS_NAMESPACE_DENIED', `K8s namespace "${ns}" is not in allowedNamespaces`)
  }
  return ns
}

export function assertReadOnlySshCommand(command: string): string {
  const trimmed = command.trim()
  if (!trimmed) throw new OpsPilotError('E_OPS_EMPTY_COMMAND', 'SSH command cannot be empty')
  if (FORBIDDEN_SHELL_META.test(trimmed)) {
    throw new OpsPilotError('E_OPS_SHELL_BYPASS_BLOCKED', 'Shell pipes, redirects, command substitution, and chaining are forbidden in read-only SSH')
  }
  const binary = trimmed.split(/\s+/)[0] ?? ''
  if (!SSH_READONLY_ALLOWLIST.has(binary)) {
    throw new OpsPilotError('E_OPS_SSH_CMD_DENIED', `Command "${binary}" is not in the read-only SSH allowlist`)
  }
  return trimmed
}

export function assertSafeGuardedExec(command: string): void {
  if (FORBIDDEN_DOCKER_OR_K8S.test(command)) {
    throw new OpsPilotError('E_OPS_PRIVILEGED_BLOCKED', `High-risk command blocked by safety policy: ${command}`)
  }
}

export async function enforceOpsExecApproval(params: {
  readOnly: boolean
  targetId: string
  command: string
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new OpsPilotError('E_OPS_READONLY_BLOCKED', 'ops_exec_guarded is disabled while readOnly=true')
  }
  assertSafeGuardedExec(params.command)
  if (!params.approval) {
    throw new OpsPilotError('E_OPS_APPROVAL_REQUIRED', 'Fail-closed: ctx.approval is required for ops_exec_guarded')
  }
  const decision = await params.approval.request({
    action: 'ops_exec_guarded',
    summary: `Execute guarded ops command on ${params.targetId}`,
    details: { targetId: params.targetId, command: params.command },
  })
  if (!decision.approved) {
    throw new OpsPilotError('E_OPS_APPROVAL_REJECTED', decision.reason || 'Ops execution rejected by approval gate')
  }
}

export function capAndMaskLogs(rawLines: readonly string[], maxLines: number, maxBytes: number, mask?: (t: string) => string): string {
  const sliced = rawLines.slice(-Math.max(1, maxLines)).join('\n')
  const masked = mask ? mask(sliced) : sliced.replace(/(bearer\s+[a-z0-9._-]+|password\s*=\s*\S+)/gi, '[REDACTED]')
  if (Buffer.byteLength(masked, 'utf8') <= maxBytes) return masked
  const suffix = '\n...[logs truncated to <=8 KB budget]'
  return Buffer.from(masked, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
