import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  DEFAULT_OPS_PILOT_CONFIG,
  OpsPilotError,
  type ApprovalGate,
  type MaskScanner,
  type OpsPilotConfig,
} from './contracts.js'
import { OpsPilotEngine } from './core.js'
import { capAndMaskLogs } from './guards.js'
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'
import { isFiberLive } from '@perrylink/dsh-core/runtime/lifecycle'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-ops-pilot'
export const inject = ['tools'] as const

export interface OpsPilotContext extends Context {
  approval?: ApprovalGate
  dshMask?: MaskScanner
}

const text = (v: string) => [{ type: 'text' as const, text: capAndMaskLogs([v], 200, 8192) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string', required: true },
    summary: { type: 'string', required: true },
    nextAction: { type: 'string', required: true },
    yamlSnippet: { type: 'string' },
  },
}

const K8S_READ_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    namespace: { type: 'string', required: true },
    resource: { type: 'string', required: true },
    verb: { type: 'string', required: true },
    readOnly: { type: 'boolean', required: true },
  },
}

export function createTools(engine: OpsPilotEngine, config: OpsPilotConfig, approval?: ApprovalGate) {
  const listTargets = defineTool({
    name: 'ops_list_targets',
    description: 'List Docker, Kubernetes, and SSH targets with Windows Named Pipe auto-detection.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          targets: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                kind: { type: 'string', required: true },
                endpoint: { type: 'string', required: true },
                readOnly: { type: 'boolean', required: true },
                secretRef: { type: 'string' },
              },
            },
          },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { targets: unknown[]; setupHint?: SetupHintPayload }) =>
        text(v.targets.length > 0 ? `${v.targets.length} target(s).` : (v.setupHint ? formatSetupHintText(v.setupHint) : '0 target(s).')),
    },
    isConcurrencySafe: () => true,
    async execute() {
      const targets = engine.listTargets()
      if (targets.length === 0) {
        return {
          targets,
          setupHint: toStructuredSetupHint({
            code: 'E_OPS_NO_TARGETS',
            summary: '尚未检测到任何 Docker / Kubernetes / SSH 运维目标。',
            nextAction: '在 dsh-ops-pilot 配置中添加目标环境，SSH/远程集群请配合 dsh-keyseam 绑定凭据。',
            yamlSnippet: 'dsh plugin --profile <name> add dsh-keyseam',
          }),
        }
      }
      return { targets }
    },
  })
  const inspectContainer = defineTool({
    name: 'ops_inspect_container',
    description: 'Read-only container metadata inspection.',
    parameters: { containerId: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          endpoint: { type: 'string', required: true },
          containerId: { type: 'string', required: true },
          mode: { type: 'string', required: true },
        },
      },
      render: (_a, v: { containerId: string }) => text(`Inspected ${v.containerId}`),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return engine.inspectContainer(args.containerId) },
  })
  const tailLogs = defineTool({
    name: 'ops_tail_logs',
    description: 'Tail container logs with line/byte caps and automatic secret masking.',
    parameters: { containerId: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          containerId: { type: 'string', required: true },
          maxLines: { type: 'number', required: true },
          output: { type: 'string', required: true },
        },
      },
      render: (_a, v: { output: string }) => text(v.output),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return engine.tailLogs(args.containerId) },
  })
  const k8sGet = defineTool({
    name: 'ops_k8s_get',
    description: 'Read-only Kubernetes resource get restricted to allowedNamespaces.',
    parameters: { namespace: { type: 'string', required: true }, resource: { type: 'string', required: true } },
    output: { schema: K8S_READ_SCHEMA, render: (_a, v: { namespace: string; resource: string }) => text(`k8s get ${v.resource} -n ${v.namespace}`) },
    isConcurrencySafe: () => true,
    async execute(args) { return engine.k8sGet(args.namespace, args.resource) },
  })
  const k8sEvents = defineTool({
    name: 'ops_k8s_events',
    description: 'Read-only Kubernetes namespace events restricted to allowedNamespaces.',
    parameters: { namespace: { type: 'string', required: true } },
    output: { schema: K8S_READ_SCHEMA, render: (_a, v: { namespace: string }) => text(`k8s events -n ${v.namespace}`) },
    isConcurrencySafe: () => true,
    async execute(args) { return engine.k8sEvents(args.namespace) },
  })
  const sshReadOnly = defineTool({
    name: 'ops_ssh_readonly',
    description: 'Run a single allowlisted read-only diagnostic command over SSH (pipes/redirects blocked).',
    parameters: { targetId: { type: 'string', required: true }, command: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          targetId: { type: 'string', required: true },
          command: { type: 'string', required: true },
          readOnly: { type: 'boolean', required: true },
        },
      },
      render: (_a, v: { command: string }) => text(`SSH ro: ${v.command}`),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return engine.sshReadOnly(args.targetId, args.command) },
  })
  const execGuarded = defineTool({
    name: 'ops_exec_guarded',
    description: 'Optional guarded ops execution (hidden in readOnly mode; requires Fail-Closed ctx.approval).',
    parameters: { targetId: { type: 'string', required: true }, command: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          targetId: { type: 'string', required: true },
          command: { type: 'string', required: true },
          approved: { type: 'boolean', required: true },
        },
      },
      render: (_a, v: { targetId: string }) => text(`Executed on ${v.targetId}`),
    },
    async execute(args) { return engine.execGuarded(args.targetId, args.command, approval) },
  })

  return config.readOnly
    ? [listTargets, inspectContainer, tailLogs, k8sGet, k8sEvents, sshReadOnly]
    : [listTargets, inspectContainer, tailLogs, k8sGet, k8sEvents, sshReadOnly, execGuarded]
}

export async function apply(ctx: OpsPilotContext, rawConfig: Partial<OpsPilotConfig> = {}): Promise<void> {
  if (!isFiberLive(ctx)) return
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const config: OpsPilotConfig = { ...DEFAULT_OPS_PILOT_CONFIG, ...rawConfig }
  const engine = new OpsPilotEngine(config, ctx.get('dshMask'))
  if (!config.enabled) return

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return next()
    if (exec.name === 'ops_exec_guarded' && config.readOnly) {
      throw new OpsPilotError(
        'E_OPS_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_OPS_PREEXEC_BLOCKED',
          summary: 'tools/pre-execute blocked ops_exec_guarded in readOnly mode.',
          nextAction: '在 dsh-ops-pilot 配置中设置 readOnly: false 并确保已启用审批网关后再执行受控运维命令。',
          yamlSnippet: 'config:\n  readOnly: false',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(engine, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-ops-pilot: tools')
  else registerAll()
}
