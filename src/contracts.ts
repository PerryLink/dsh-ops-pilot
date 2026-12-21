export type OpsTargetKind = 'docker' | 'k8s' | 'ssh'

export interface OpsTargetMeta {
  id: string
  kind: OpsTargetKind
  endpoint: string
  readOnly: boolean
  secretRef?: string
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface MaskScanner {
  mask?(text: string): string
}

export interface OpsPilotConfig {
  enabled: boolean
  readOnly: boolean
  allowedNamespaces: string[]
  maxLogLines: number
  maxSummaryBytes: number
  targets: OpsTargetMeta[]
}

export const DEFAULT_OPS_PILOT_CONFIG: OpsPilotConfig = {
  enabled: true,
  readOnly: true,
  allowedNamespaces: ['default'],
  maxLogLines: 200,
  maxSummaryBytes: 8192,
  targets: [],
}

export class OpsPilotError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'OpsPilotError'
    this.code = code
  }
}
