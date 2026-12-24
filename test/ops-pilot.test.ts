import test from 'node:test'
import assert from 'node:assert/strict'
import { OpsPilotEngine } from '../lib/core.js'
import {
  assertNamespaceAllowed,
  assertReadOnlySshCommand,
  assertSafeGuardedExec,
  resolveDockerEndpoint,
} from '../lib/guards.js'
import { apply } from '../lib/index.js'

test('Windows Docker uses Named Pipe and SSH blocks pipe/redirect write bypasses', () => {
  assert.equal(resolveDockerEndpoint('win32'), '//./pipe/docker_engine')
  assert.equal(resolveDockerEndpoint('linux'), '/var/run/docker.sock')
  assert.equal(assertReadOnlySshCommand('df -h'), 'df -h')
  assert.throws(() => assertReadOnlySshCommand('cat /etc/hosts | tee /tmp/pwn'), /E_OPS_SHELL_BYPASS_BLOCKED/)
  assert.throws(() => assertReadOnlySshCommand('rm -rf /'), /E_OPS_SSH_CMD_DENIED/)
  assert.throws(() => assertSafeGuardedExec('kubectl delete pod web-1'), /E_OPS_PRIVILEGED_BLOCKED/)
  assert.throws(() => assertSafeGuardedExec('docker run --privileged alpine'), /E_OPS_PRIVILEGED_BLOCKED/)
})

test('K8s namespace allowlist and log masking/caps work', () => {
  assert.throws(() => assertNamespaceAllowed('kube-system', ['default']), /E_OPS_NAMESPACE_DENIED/)
  const engine = new OpsPilotEngine({ allowedNamespaces: ['default'] })
  const logs = engine.tailLogs('c1', ['INFO ok', 'Authorization: Bearer secret-xyz-123'])
  assert.ok(!logs.output.includes('secret-xyz-123'))
  assert.ok(logs.output.includes('[REDACTED]'))
})

test('readOnly registers 6 tools, hides ops_exec_guarded, and blocks tools/pre-execute', async () => {
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.equal(registered.length, 6)
  assert.ok(!registered.some((t) => t.name === 'ops_exec_guarded'))
  await assert.rejects(async () => await hook?.({ name: 'ops_exec_guarded', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_OPS_PREEXEC_BLOCKED/)
})
