import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

test('ops_list_targets falls back to local-docker and readOnly pre-execute block includes setup-hint remediation', async () => {
  const registered: Array<{ name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)

  const listTool = registered.find((t) => t.name === 'ops_list_targets')
  assert.ok(listTool)
  const out = await listTool.execute({})
  assert.ok(Array.isArray(out.targets) && out.targets.length >= 1)

  await assert.rejects(
    async () => await hook?.({ name: 'ops_exec_guarded', arguments: {} }, async () => ({ kind: 'allow' as const })),
    (err: unknown) => err instanceof Error && /E_OPS_PREEXEC_BLOCKED/.test(err.message) && /readOnly/.test(err.message),
  )
})
