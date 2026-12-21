import {
  DEFAULT_OPS_PILOT_CONFIG,
  type ApprovalGate,
  type MaskScanner,
  type OpsPilotConfig,
  type OpsTargetMeta,
} from './contracts.js'
import {
  assertNamespaceAllowed,
  assertReadOnlySshCommand,
  capAndMaskLogs,
  enforceOpsExecApproval,
  resolveDockerEndpoint,
} from './guards.js'

export class OpsPilotEngine {
  readonly #config: OpsPilotConfig
  readonly #targets: OpsTargetMeta[]
  readonly #mask?: MaskScanner

  constructor(config: Partial<OpsPilotConfig> = {}, mask?: MaskScanner) {
    this.#config = { ...DEFAULT_OPS_PILOT_CONFIG, ...config }
    this.#mask = mask
    this.#targets = this.#config.targets.length > 0
      ? [...this.#config.targets]
      : [{ id: 'local-docker', kind: 'docker', endpoint: resolveDockerEndpoint(), readOnly: true }]
  }

  listTargets(): OpsTargetMeta[] {
    return this.#targets.map((t) => ({ ...t, readOnly: this.#config.readOnly || t.readOnly }))
  }

  inspectContainer(containerId: string) {
    return {
      endpoint: resolveDockerEndpoint(),
      containerId,
      mode: 'read-only-inspect',
    }
  }

  tailLogs(containerId: string, lines: readonly string[] = []) {
    return {
      containerId,
      maxLines: this.#config.maxLogLines,
      output: capAndMaskLogs(lines, this.#config.maxLogLines, this.#config.maxSummaryBytes, this.#mask?.mask),
    }
  }

  k8sGet(namespace: string, resource: string) {
    const ns = assertNamespaceAllowed(namespace, this.#config.allowedNamespaces)
    return { namespace: ns, resource, verb: 'get', readOnly: true }
  }

  k8sEvents(namespace: string) {
    const ns = assertNamespaceAllowed(namespace, this.#config.allowedNamespaces)
    return { namespace: ns, resource: 'events', verb: 'list', readOnly: true }
  }

  sshReadOnly(targetId: string, command: string) {
    const safeCmd = assertReadOnlySshCommand(command)
    return { targetId, command: safeCmd, readOnly: true }
  }

  async execGuarded(targetId: string, command: string, approval?: ApprovalGate) {
    await enforceOpsExecApproval({ readOnly: this.#config.readOnly, targetId, command, approval })
    return { targetId, command, approved: true }
  }
}
