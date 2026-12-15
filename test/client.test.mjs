import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

let loaded
globalThis.window = {
  __ModuleLoader__: {
    load(definition) {
      loaded = definition
    },
  },
}

await import('../client.js')

assert.equal(loaded.id, '@local/dsh-comfort')
const react = {
  createElement: (...args) => args,
  useState: value => [value, () => {}],
  useCallback: fn => fn,
  useRef: value => ({ current: value }),
  useEffect: () => {},
}
const plugin = loaded.factory(name => {
  assert.equal(name, 'react')
  return react
})
assert.equal(typeof plugin.apply, 'function')

const testApi = plugin.__test
assert.equal(testApi.formatCost(0), '$0.00')
assert.equal(testApi.formatCost(0.0015), '$0.0015')
assert.equal(testApi.formatCost(0.00029), '$0.00029')
assert.equal(testApi.formatCost(1.234), '$1.23')
assert.equal(testApi.formatAmount('9.456', 'USD'), '$9.45')
assert.equal(testApi.formatAmount('0.001', 'USD'), '<$0.01')
assert.equal(testApi.formatAmount('0', 'USD'), '$0.00')

const flash = testApi.PRICING['deepseek-flash']
const sample = { uncachedInputTokens: 1_000_000, cacheReadTokens: 1_000_000, cacheWriteTokens: 1_000_000, outputTokens: 1_000_000 }
const peakCost = testApi.costForUsage(sample, flash, { peak: true })
const offPeakCost = testApi.costForUsage(sample, flash, { peak: false })
assert.equal(Number(peakCost.toFixed(6)), 1.806)
assert.equal(Number(offPeakCost.toFixed(6)), 0.903)

const at = iso => Date.parse(iso)
assert.deepEqual(testApi.tariffAt(at('2026-12-15T11:27:00Z')), {
  peak: false,
  changesAt: at('2026-12-16T01:00:00Z'),
})
assert.deepEqual(testApi.tariffAt(at('2026-12-15T01:30:00Z')), {
  peak: true,
  changesAt: at('2026-12-15T04:00:00Z'),
})
assert.deepEqual(testApi.tariffAt(at('2026-12-15T05:00:00Z')), {
  peak: false,
  changesAt: at('2026-12-15T06:00:00Z'),
})
assert.deepEqual(testApi.tariffAt(at('2026-12-15T06:30:00Z')), {
  peak: true,
  changesAt: at('2026-12-15T10:00:00Z'),
})
assert.deepEqual(testApi.tariffAt(at('2026-12-15T10:30:00Z')), {
  peak: false,
  changesAt: at('2026-12-16T01:00:00Z'),
})
assert.deepEqual(testApi.tariffAt(at('2026-12-19T02:00:00Z')), {
  peak: false,
  changesAt: at('2026-12-21T01:00:00Z'),
})

assert.deepEqual(testApi.parseGitHead('ref: refs/heads/feature/test\n'), { kind: 'branch', name: 'feature/test' })
assert.deepEqual(testApi.parseGitHead('0123456789abcdef0123456789abcdef01234567\n'), { kind: 'detached', hash: '0123456' })
assert.deepEqual(testApi.parseGitHead('ref: refs/remotes/origin/main\n'), { kind: 'branch', name: 'origin/main' })
assert.equal(testApi.parseGitHead('not a ref'), null)

const legacyNodes = [
  { kind: 'assistant', turn: 1, time: 100, providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' }, usage: { inputTokens: 100, outputTokens: 20, cacheReadTokens: 50, cacheWriteTokens: 0 } },
  { kind: 'user', turn: 2, time: 150 },
  { kind: 'assistant', turn: 2, time: 200, providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' }, usage: { inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4 } },
  { kind: 'assistant', turn: 2, time: 250, providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' }, usage: { inputTokens: 10, outputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 0 } },
]
assert.deepEqual(testApi.latestTurnUsage(legacyNodes), {
  turn: 2,
  time: 250,
  route: { provider: 'deepseek-account', model: 'deepseek-flash' },
  usage: { uncachedInputTokens: 11, outputTokens: 22, cacheReadTokens: 33, cacheWriteTokens: 4 },
})
assert.equal(testApi.latestTurnUsage([]), null)
assert.deepEqual(testApi.routeFromModelSelection({
  lastUsed: { provider: 'deepseek-account', model: 'deepseek-flash' },
  next: null,
}), { provider: 'deepseek-account', model: 'deepseek-flash' })
assert.deepEqual(testApi.routeFromModelSelection({
  lastUsed: { provider: 'old', model: 'old-model' },
  next: { provider: 'deepseek-account', model: 'deepseek-flash' },
}), { provider: 'deepseek-account', model: 'deepseek-flash' })
assert.equal(testApi.routeFromModelSelection(null), null)

const registered = []
let files = {
  '.git/HEAD': 'ref: refs/heads/main\n',
}
let reads = []
const ctx = {
  effect(fn) { fn() },
  locale: {
    register() { return () => {} },
    bind() { return key => key },
    getSnapshot() { return { active: 'en' } },
  },
  on() {},
  slots: {
    inject(name, callback) {
      return callback()
    },
    register(options, component) {
      registered.push({ options, component })
      return () => {}
    },
  },
  remoteAccess: {
    whenAccess(resource, callback) {
      assert.equal(resource, 'account/watch')
      return callback()
    },
  },
  accountUi: {
    getSnapshot() { return { view: { status: 'signed-out' }, failed: false } },
    clientMetadata(locale) { return { version: '1.2.3', locale, timezoneOffsetSeconds: 0 } },
  },
  remote: {
    account: {
      async getBalance() { return { ok: true, value: null } },
    },
    workspaceFiles: {
      async read(sessionId, path, range, signal) {
        reads.push({ sessionId, path, range, signal })
        const text = files[path]
        if (text === undefined) return { ok: false, error: { code: 'not-found' } }
        return { ok: true, value: { text } }
      },
    },
  },
}

plugin.apply(ctx)
assert.deepEqual(registered.map(entry => entry.options.id).sort(), [
  'comfort-branch',
  'comfort-cost',
  'comfort-offpeak',
  'comfort-status',
  'comfort-wallet',
])
const byId = Object.fromEntries(registered.map(entry => [entry.options.id, entry.options]))
assert.equal(byId['comfort-status'].name, 'settings.section')
assert.equal(byId['comfort-branch'].order, 2)
assert.equal(byId['comfort-offpeak'].order, 3)
assert.equal(byId['comfort-cost'].order, 4)
assert.equal(byId['comfort-wallet'].order, 5)
assert.equal(byId['comfort-status'].locale, 'comfort.statusbar')

const branchInject = byId['comfort-branch'].inject()
assert.deepEqual(await branchInject.fetchBranch('session-1'), { kind: 'branch', name: 'main' })
assert.equal(reads[0].sessionId, 'session-1')
assert.equal(reads[0].path, '.git/HEAD')
assert.deepEqual(reads[0].range, { offset: 1, limit: 1 })
assert.ok(reads[0].signal instanceof AbortSignal)

reads = []
files = {
  '.git': 'gitdir: C:/repo/.git/worktrees/wt\n',
  'C:/repo/.git/worktrees/wt/HEAD': 'ref: refs/heads/worktree-branch\n',
}
assert.deepEqual(await branchInject.fetchBranch('session-2'), { kind: 'branch', name: 'worktree-branch' })
assert.deepEqual(reads.map(read => read.path), ['.git/HEAD', '.git', 'C:/repo/.git/worktrees/wt/HEAD'])

files = {}
assert.equal(await branchInject.fetchBranch('session-3'), null)

const schema = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
assert.equal(schema.dsh.client.platform, 'web')
assert.equal(schema.dsh.client.immediately, true)
assert.ok(schema.dsh.client.inject.includes('@deepseek-ai/dsh-api-workspace-files'))

console.log('comfort plugin tests passed')
