window.__ModuleLoader__.load({
  id: '@local/dsh-comfort',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'comfort.statusbar'
    const PREFS_KEY = 'dsh.comfort.statusBar.v1'
    const PREFS_EVENT = 'dsh-comfort:prefs'
    const REFRESH_INTERVAL_MS = 60_000
    const POLL_INTERVAL_MS = 30_000
    const MINUTE_MS = 60_000
    const DAY_MS = 86_400_000

    const DEFAULT_PREFS = {
      showWallet: true,
      showCost: true,
      showTurnCost: true,
      showBranch: true,
      showOffPeak: true,
      compact: false,
    }

    // Peak rates in USD per million tokens, matching the local Reasonix configuration.
    const PRICING = {
      'deepseek-flash': { input: 0.30, cacheRead: 0.006, output: 1.20, cacheWrite: 0.30 },
      'deepseek-v4-flash': { input: 0.30, cacheRead: 0.006, output: 1.20, cacheWrite: 0.30 },
      'deepseek-v4-flash-vision-exp': { input: 0.30, cacheRead: 0.006, output: 1.20, cacheWrite: 0.30 },
      'deepseek-v4-pro': { input: 1.32, cacheRead: 0.044, output: 3.96, cacheWrite: 1.32 },
    }

    const en = {
      'settings.title': 'Status bar',
      'settings.description': 'Choose which readings appear beside the composer.',
      'settings.showWallet': 'Show wallet balance',
      'settings.showCost': 'Show session cost',
      'settings.showTurnCost': 'Show turn cost',
      'settings.showBranch': 'Show git branch',
      'settings.showOffPeak': 'Show tariff period',
      'settings.compact': 'Compact readings',
      'settings.compactHint': 'Shortens cost and tariff readings where possible.',
      'settings.builtinNote': 'The built-in activity and usage pills follow Settings → Chat → Performance usage.',
      'settings.reset': 'Reset to defaults',
      'wallet.aria': 'Wallet balance: {amount}. Click to refresh.',
      'wallet.balance': 'Wallet balance: {amount}',
      'wallet.bonus': 'Granted balance: {amount}',
      'wallet.refresh': 'Click to refresh',
      'cost.sessionShort': 'Session',
      'cost.turnShort': 'Turn',
      'cost.tooltipTitle': 'Estimated cost',
      'cost.tooltipSession': 'Session: {value}',
      'cost.tooltipTurn': 'Turn: {value}',
      'cost.tooltipModelTariff': 'Model: {model} · {tariff}',
      'cost.tooltipEstimated': 'Estimated from provider-reported tokens at list rates; mixed-model sessions are approximate.',
      'branch.aria': 'Git branch: {branch}. Click to refresh.',
      'branch.detached': 'detached {hash}',
      'branch.tooltip': 'Git branch: {branch}',
      'tariff.peak': 'Peak',
      'tariff.offPeak': 'Off-peak',
      'tariff.peakUntil': "Billed at the vendor's published peak rate now; off-peak again in about {left}.",
      'tariff.offPeakUntil': "Billed at the vendor's published off-peak rate now; peak starts in about {left}.",
      'tariff.note': 'Weekday UTC schedule; Chinese public holidays are not modeled.',
      'duration.minutes': '{n} min',
      'duration.hours': '{n} h',
      'duration.hoursMinutes': '{h} h {m} min',
      'duration.days': '{n} d',
    }
    const ru = {
      'settings.title': 'Строка состояния',
      'settings.description': 'Выберите, какие показатели показывать рядом с композером.',
      'settings.showWallet': 'Показывать баланс кошелька',
      'settings.showCost': 'Показывать стоимость сессии',
      'settings.showTurnCost': 'Показывать стоимость хода',
      'settings.showBranch': 'Показывать ветку Git',
      'settings.showOffPeak': 'Показывать период тарифа',
      'settings.compact': 'Компактные показатели',
      'settings.compactHint': 'По возможности сокращает стоимость и тариф.',
      'settings.builtinNote': 'Встроенные показатели активности и использования по-прежнему следуют разделу «Настройки → Чат → Использование производительности».',
      'settings.reset': 'Сбросить',
      'wallet.aria': 'Баланс кошелька: {amount}. Нажмите, чтобы обновить.',
      'wallet.balance': 'Баланс кошелька: {amount}',
      'wallet.bonus': 'Подарочный баланс: {amount}',
      'wallet.refresh': 'Нажмите, чтобы обновить',
      'cost.sessionShort': 'Сессия',
      'cost.turnShort': 'Ход',
      'cost.tooltipTitle': 'Оценка стоимости',
      'cost.tooltipSession': 'Сессия: {value}',
      'cost.tooltipTurn': 'Ход: {value}',
      'cost.tooltipModelTariff': 'Модель: {model} · {tariff}',
      'cost.tooltipEstimated': 'Оценка по токенам от провайдера и прайс-листу; сессии со сменой модели приблизительны.',
      'branch.aria': 'Ветка Git: {branch}. Нажмите, чтобы обновить.',
      'branch.detached': 'отсоединён {hash}',
      'branch.tooltip': 'Ветка Git: {branch}',
      'tariff.peak': 'Пик',
      'tariff.offPeak': 'Льготный',
      'tariff.peakUntil': 'Сейчас действует пиковый тариф; льготный начнётся примерно через {left}.',
      'tariff.offPeakUntil': 'Сейчас действует льготный тариф; пик начнётся примерно через {left}.',
      'tariff.note': 'Расписание по будням UTC; государственные праздники Китая не учитываются.',
      'duration.minutes': '{n} мин',
      'duration.hours': '{n} ч',
      'duration.hoursMinutes': '{h} ч {m} мин',
      'duration.days': '{n} д',
    }

    function readPrefs() {
      try {
        const raw = globalThis.localStorage?.getItem(PREFS_KEY)
        if (!raw) return { ...DEFAULT_PREFS }
        const parsed = JSON.parse(raw)
        return { ...DEFAULT_PREFS, ...parsed }
      } catch {
        return { ...DEFAULT_PREFS }
      }
    }

    function writePrefs(patch) {
      const next = { ...readPrefs(), ...patch }
      try {
        globalThis.localStorage?.setItem(PREFS_KEY, JSON.stringify(next))
      } catch {
        // Preferences are a convenience; a blocked storage backend keeps the defaults.
      }
      globalThis.window?.dispatchEvent(new Event(PREFS_EVENT))
      return next
    }

    function usePrefs() {
      const [prefs, setPrefs] = React.useState(readPrefs)
      React.useEffect(() => {
        const sync = () => setPrefs(readPrefs())
        globalThis.window?.addEventListener(PREFS_EVENT, sync)
        globalThis.window?.addEventListener('storage', sync)
        return () => {
          globalThis.window?.removeEventListener(PREFS_EVENT, sync)
          globalThis.window?.removeEventListener('storage', sync)
        }
      }, [])
      return prefs
    }

    function useNow() {
      const [now, setNow] = React.useState(() => Date.now())
      React.useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), POLL_INTERVAL_MS)
        return () => clearInterval(timer)
      }, [])
      return now
    }

    function symbolFor(currency) {
      if (currency === 'CNY') return '¥'
      if (currency === 'USD') return '$'
      return `${currency} `
    }

    function addCommas(value) {
      const [integer, fraction] = value.split('.')
      return `${Number(integer).toLocaleString('en-US')}.${fraction}`
    }

    function formatAmount(amount, currency) {
      const symbol = symbolFor(currency)
      const value = Number(amount)
      if (!Number.isFinite(value)) return `${symbol}${amount}`
      if (value === 0) return `${symbol}0.00`
      if (value < 0) {
        const abs = Math.abs(value)
        const fixed = abs < 0.01 ? '0.01' : (Math.round(abs * 100) / 100).toFixed(2)
        return `-${symbol}${addCommas(fixed)}`
      }
      if (value < 0.01) return `<${symbol}0.01`
      const fixed = (Math.floor(value * 100 + 1e-7) / 100).toFixed(2)
      return `${symbol}${addCommas(fixed)}`
    }

    function formatWallets(wallets) {
      return wallets.map(wallet => formatAmount(wallet.balance, wallet.currency)).join(' · ')
    }

    function formatCost(value) {
      if (!Number.isFinite(value)) return '—'
      if (value === 0) return '$0.00'
      const sign = value < 0 ? '-' : ''
      const abs = Math.abs(value)
      if (abs < 0.000001) return `${sign}<$0.000001`
      if (abs >= 1) return `${sign}$${addCommas(abs.toFixed(2))}`
      const precise = Number(abs.toPrecision(2))
      let text = precise.toString()
      if (!text.includes('.') || text.split('.')[1].length < 2) text = precise.toFixed(2)
      return `${sign}$${text}`
    }

    function costForUsage(usage, price, tariff) {
      if (!usage || !price) return null
      const multiplier = tariff && tariff.peak === false ? 0.5 : 1
      const amount = (Number(usage.uncachedInputTokens ?? 0) * price.input
        + Number(usage.cacheReadTokens ?? 0) * price.cacheRead
        + Number(usage.cacheWriteTokens ?? 0) * price.cacheWrite
        + Number(usage.outputTokens ?? 0) * price.output) / 1_000_000 * multiplier
      return Number.isFinite(amount) ? amount : null
    }

    function isDeepSeekRoute(route) {
      return typeof route?.provider === 'string' && route.provider.toLowerCase().includes('deepseek')
    }

    /** Return the current DeepSeek tariff period and the instant of its next change. */
    function tariffAt(nowMs) {
      const now = Number(nowMs)
      const date = new Date(now)
      const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
      const weekday = date.getUTCDay()
      const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60 + date.getUTCMilliseconds() / 60_000
      if (weekday >= 1 && weekday <= 5) {
        if (minutes >= 60 && minutes < 240) return { peak: true, changesAt: dayStart + 240 * MINUTE_MS }
        if (minutes >= 360 && minutes < 600) return { peak: true, changesAt: dayStart + 600 * MINUTE_MS }
      }
      for (let offset = 0; offset <= 8; offset += 1) {
        const startOfDay = dayStart + offset * DAY_MS
        const day = new Date(startOfDay).getUTCDay()
        if (day < 1 || day > 5) continue
        for (const startMinute of [60, 360]) {
          const start = startOfDay + startMinute * MINUTE_MS
          if (start > now) return { peak: false, changesAt: start }
        }
      }
      return { peak: false, changesAt: dayStart + 8 * DAY_MS + 60 * MINUTE_MS }
    }

    function parseGitHead(text) {
      const line = String(text).trim()
      const local = /^ref:\s*refs\/heads\/(.+)$/i.exec(line)
      if (local) return { kind: 'branch', name: local[1].trim() }
      const remote = /^ref:\s*refs\/remotes\/(.+)$/i.exec(line)
      if (remote) return { kind: 'branch', name: remote[1].trim() }
      if (/^[0-9a-f]{7,40}$/i.test(line)) return { kind: 'detached', hash: line.slice(0, 7) }
      return null
    }

    function formatCountdown(milliseconds, t) {
      const minutes = Math.max(1, Math.ceil(milliseconds / MINUTE_MS))
      if (minutes < 60) return t('duration.minutes', { n: minutes })
      if (minutes < 1440) {
        const hours = Math.floor(minutes / 60)
        const rest = minutes % 60
        return rest > 0
          ? t('duration.hoursMinutes', { h: hours, m: rest })
          : t('duration.hours', { h: hours })
      }
      return t('duration.days', { n: Math.floor(minutes / 1440) })
    }

    function borderlessPillStyle(hovered) {
      return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        minWidth: 0,
        maxWidth: '100%',
        padding: '1px 8px',
        border: 'none',
        borderRadius: 'var(--dsw-radius-sm)',
        background: hovered ? 'var(--dsw-alias-interactive-bg-hover)' : 'transparent',
        color: hovered ? 'var(--dsw-alias-label-secondary)' : 'var(--dsw-alias-label-tertiary)',
        font: 'inherit',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))',
        fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
        whiteSpace: 'nowrap',
      }
    }

    function truncateLabelStyle() {
      return { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }
    }

    function walletIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': true,
        style: { flex: 'none' },
      }, [
        h('path', { key: 'top', d: 'M2.5 4.75C2.5 3.78 3.28 3 4.25 3H11.5C12.33 3 13 3.67 13 4.5V5', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }),
        h('rect', { key: 'body', x: 2.5, y: 5, width: 11, height: 8, rx: 2, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('circle', { key: 'dot', cx: 10.75, cy: 9, r: 1, fill: 'currentColor' }),
      ])
    }

    function costIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': true, style: { flex: 'none' } }, [
        h('circle', { key: 'ring', cx: 8, cy: 8, r: 5.8, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', {
          key: 'dollar',
          d: 'M8 4.5V11.5M6.2 6.1C6.6 5.6 7.2 5.3 8 5.3C9.1 5.3 9.9 5.9 9.9 6.7C9.9 7.5 9.2 7.9 8 8.1C6.8 8.3 6.1 8.7 6.1 9.5C6.1 10.3 6.9 10.9 8 10.9C8.8 10.9 9.4 10.6 9.8 10.1',
          stroke: 'currentColor', strokeWidth: 1, strokeLinecap: 'round',
        }),
      ])
    }

    function branchIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': true, style: { flex: 'none' } }, [
        h('circle', { key: 'a', cx: 4.5, cy: 3.5, r: 1.4, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('circle', { key: 'b', cx: 4.5, cy: 12.5, r: 1.4, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('circle', { key: 'c', cx: 11.5, cy: 5, r: 1.4, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { key: 'trunk', d: 'M4.5 5V11', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }),
        h('path', { key: 'branch', d: 'M4.5 9C6.1 9 7.6 8.4 9.8 6.4', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }),
      ])
    }

    function WalletTooltip(t, wallets, bonusWallets) {
      const lines = [t('wallet.balance', { amount: formatWallets(wallets) })]
      if (bonusWallets.length > 0) lines.push(t('wallet.bonus', { amount: formatWallets(bonusWallets) }))
      lines.push(t('wallet.refresh'))
      return lines.join('\n')
    }

    function WalletPill({ t, fetchBalance, subscribeRefresh }) {
      const prefs = usePrefs()
      const [state, setState] = React.useState({ kind: 'loading' })
      const [hovered, setHovered] = React.useState(false)
      const activeRef = React.useRef(true)
      const refresh = React.useCallback(async () => {
        try {
          const next = await fetchBalance()
          if (activeRef.current) setState(next)
        } catch {
          if (activeRef.current) setState({ kind: 'unavailable' })
        }
      }, [fetchBalance])
      React.useEffect(() => {
        if (!prefs.showWallet) return
        activeRef.current = true
        void refresh()
        const unsubscribe = subscribeRefresh(() => { void refresh() })
        const timer = setInterval(() => { void refresh() }, REFRESH_INTERVAL_MS)
        const onWake = () => { if (document.visibilityState === 'visible') void refresh() }
        document.addEventListener('visibilitychange', onWake)
        window.addEventListener('focus', onWake)
        return () => {
          activeRef.current = false
          unsubscribe()
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onWake)
          window.removeEventListener('focus', onWake)
        }
      }, [prefs.showWallet, refresh, subscribeRefresh])
      if (!prefs.showWallet || state.kind !== 'ready') return null
      const wallets = state.wallets.length > 0 ? state.wallets : state.bonusWallets
      if (wallets.length === 0) return null
      const primary = formatWallets(wallets)
      const title = WalletTooltip(t, wallets, state.bonusWallets)
      return h('button', {
        type: 'button',
        'data-wallet-balance': true,
        'aria-label': t('wallet.aria', { amount: primary }),
        title,
        onClick: () => { void refresh() },
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocus: () => setHovered(true),
        onBlur: () => setHovered(false),
        style: { ...borderlessPillStyle(hovered), cursor: 'pointer' },
      }, prefs.compact ? null : walletIcon(), h('span', null, primary))
    }

    function useLegacyNodes(useChat) {
      return useChat(snapshot => snapshot.legacy.nodes)
    }

    function routeFromModelSelection(selection) {
      const chosen = selection?.next ?? selection?.lastUsed
      if (chosen?.provider && chosen?.model) return { provider: chosen.provider, model: chosen.model }
      return null
    }

    function latestTurnUsage(nodes) {
      let latest
      for (let index = nodes.length - 1; index >= 0; index -= 1) {
        const node = nodes[index]
        if (node?.kind === 'assistant' && node.usage !== undefined && node.usage !== null) {
          latest = node
          break
        }
      }
      if (latest === undefined) return null
      const usage = { uncachedInputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }
      let route = null
      let time = latest.time
      for (const node of nodes) {
        if (node?.kind !== 'assistant' || node.turn !== latest.turn || node.usage === undefined || node.usage === null) continue
        usage.uncachedInputTokens += Number(node.usage.inputTokens ?? 0)
        usage.outputTokens += Number(node.usage.outputTokens ?? 0)
        usage.cacheReadTokens += Number(node.usage.cacheReadTokens ?? 0)
        usage.cacheWriteTokens += Number(node.usage.cacheWriteTokens ?? 0)
        if (typeof node.time === 'number' && (time === undefined || node.time > time)) time = node.time
        if (node.providerMetadata?.provider && node.providerMetadata?.model) {
          route = { provider: node.providerMetadata.provider, model: node.providerMetadata.model }
        }
      }
      return { turn: latest.turn, time, route, usage }
    }

    function OffPeakPill({ useProjection, t }) {
      const prefs = usePrefs()
      const modelSelection = useProjection('modelSelection')
      const now = useNow()
      const route = routeFromModelSelection(modelSelection)
      if (!prefs.showOffPeak || !isDeepSeekRoute(route)) return null
      const phase = tariffAt(now)
      const label = t(phase.peak ? 'tariff.peak' : 'tariff.offPeak')
      const left = formatCountdown(phase.changesAt - now, t)
      const title = `${phase.peak ? t('tariff.peakUntil', { left }) : t('tariff.offPeakUntil', { left })}\n${t('tariff.note')}`
      return h('span', {
        title,
        'data-comfort-tariff': true,
        style: borderlessPillStyle(false),
      }, prefs.compact ? label : `${label} ${left}`)
    }

    function CostPill({ useChat, useProjection, t }) {
      const prefs = usePrefs()
      const usage = useProjection('tokenUsage')
      const modelSelection = useProjection('modelSelection')
      const nodes = useLegacyNodes(useChat)
      const now = useNow()
      const route = routeFromModelSelection(modelSelection)
      const price = isDeepSeekRoute(route) ? PRICING[route.model] : undefined
      const sessionCost = price && usage ? costForUsage(usage, price, tariffAt(now)) : null
      const latestTurn = latestTurnUsage(nodes)
      const turnCost = price && latestTurn ? costForUsage(latestTurn.usage, price, tariffAt(latestTurn.time)) : null
      const showSession = prefs.showCost && sessionCost !== null
      const showTurn = prefs.showTurnCost && turnCost !== null
      if (!prefs.showCost && !prefs.showTurnCost) return null
      if ((!showSession || sessionCost === 0) && (!showTurn || turnCost === 0)) return null
      const sessionText = showSession ? formatCost(sessionCost) : null
      const turnText = showTurn ? formatCost(turnCost) : null
      const parts = []
      if (showSession) parts.push(prefs.compact ? sessionText : `${t('cost.sessionShort')} ${sessionText}`)
      if (showTurn) parts.push(prefs.compact ? turnText : `${t('cost.turnShort')} ${turnText}`)
      const label = parts.join(' · ')
      const tariff = tariffAt(now)
      const title = [
        t('cost.tooltipTitle'),
        t('cost.tooltipSession', { value: showSession ? sessionText : '—' }),
        t('cost.tooltipTurn', { value: showTurn ? turnText : '—' }),
        t('cost.tooltipModelTariff', { model: route?.model ?? '—', tariff: t(tariff.peak ? 'tariff.peak' : 'tariff.offPeak') }),
        t('cost.tooltipEstimated'),
      ].join('\n')
      return h('span', {
        title,
        'data-comfort-cost': true,
        style: borderlessPillStyle(false),
      }, prefs.compact ? null : costIcon(), h('span', null, label))
    }

    function BranchPill({ t, sessionId, fetchBranch }) {
      const prefs = usePrefs()
      const [branch, setBranch] = React.useState(null)
      const [hovered, setHovered] = React.useState(false)
      const activeRef = React.useRef(true)
      const refresh = React.useCallback(async () => {
        if (!sessionId) return
        try {
          const next = await fetchBranch(sessionId)
          if (activeRef.current) setBranch(next)
        } catch {
          if (activeRef.current) setBranch(null)
        }
      }, [fetchBranch, sessionId])
      React.useEffect(() => {
        if (!prefs.showBranch) {
          setBranch(null)
          return
        }
        activeRef.current = true
        void refresh()
        const timer = setInterval(() => { void refresh() }, POLL_INTERVAL_MS)
        const onWake = () => { if (document.visibilityState === 'visible') void refresh() }
        document.addEventListener('visibilitychange', onWake)
        window.addEventListener('focus', onWake)
        return () => {
          activeRef.current = false
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onWake)
          window.removeEventListener('focus', onWake)
        }
      }, [prefs.showBranch, refresh])
      if (!prefs.showBranch || branch === null) return null
      const name = branch.kind === 'detached' ? t('branch.detached', { hash: branch.hash }) : branch.name
      return h('button', {
        type: 'button',
        'data-comfort-branch': true,
        'aria-label': t('branch.aria', { branch: name }),
        title: t('branch.tooltip', { branch: name }),
        onClick: () => { void refresh() },
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocus: () => setHovered(true),
        onBlur: () => setHovered(false),
        style: { ...borderlessPillStyle(hovered), cursor: 'pointer' },
      }, branchIcon(), h('span', { style: truncateLabelStyle() }, name))
    }

    function StatusBarSettings({ t }) {
      const prefs = usePrefs()
      const rowStyle = { display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }
      const control = (key, label, hint) => h('label', { key, style: rowStyle },
        h('input', {
          type: 'checkbox',
          checked: Boolean(prefs[key]),
          onChange: event => { writePrefs({ [key]: event.target.checked }) },
        }),
        h('span', null, label),
        hint ? h('span', { style: { color: 'var(--dsw-alias-label-tertiary)' } }, hint) : null,
      )
      return h('section', {
        style: {
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: '8px 0',
          fontSize: 13,
          lineHeight: '22px',
          color: 'var(--dsw-alias-label-primary)',
        },
      }, [
        h('h2', { key: 'title', style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('settings.title')),
        h('p', { key: 'description', style: { margin: 0, color: 'var(--dsw-alias-label-secondary)' } }, t('settings.description')),
        h('div', { key: 'rows', style: { display: 'flex', flexDirection: 'column', gap: 8 } }, [
          control('showWallet', t('settings.showWallet')),
          control('showCost', t('settings.showCost')),
          control('showTurnCost', t('settings.showTurnCost')),
          control('showBranch', t('settings.showBranch')),
          control('showOffPeak', t('settings.showOffPeak')),
          control('compact', t('settings.compact'), t('settings.compactHint')),
        ]),
        h('p', { key: 'builtin', style: { margin: 0, color: 'var(--dsw-alias-label-tertiary)' } }, t('settings.builtinNote')),
        h('div', { key: 'reset', style: { display: 'flex' } }, h('button', {
          type: 'button',
          onClick: () => { writePrefs(DEFAULT_PREFS) },
          style: {
            padding: '4px 10px',
            border: '0.5px solid var(--dsw-alias-border-l2)',
            borderRadius: 'var(--dsw-radius-md)',
            background: 'transparent',
            color: 'var(--dsw-alias-label-secondary)',
            font: 'inherit',
            cursor: 'pointer',
          },
        }, t('settings.reset'))),
      ])
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.account', 'remote.workspaceFiles', 'accountUi', 'remoteAccess'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, ru }), 'comfort: dictionaries')
        const t = ctx.locale.bind(NS)
        const refreshListeners = new Set()
        let balanceRequest

        const notifyRefresh = () => {
          for (const listener of refreshListeners) {
            try {
              listener()
            } catch {
              // A disposed component must not block the remaining listeners.
            }
          }
        }

        const unwrapRemote = result => {
          if (!result || typeof result !== 'object' || !('ok' in result)) return result
          return result.ok ? result.value : undefined
        }

        const fetchBalanceUncached = async () => {
          const account = ctx.accountUi.getSnapshot()
          if (account.failed || account.view?.status !== 'credential-stored') return { kind: 'signed-out' }
          try {
            const metadata = ctx.accountUi.clientMetadata(ctx.locale.getSnapshot().active)
            const result = await ctx.remote.account.getBalance(metadata)
            if (!result.ok || result.value === null) return { kind: result.ok ? 'signed-out' : 'unavailable' }
            if (result.value.status === 'failed') return { kind: 'unavailable' }
            return {
              kind: 'ready',
              wallets: Array.isArray(result.value.value) ? result.value.value : [],
              bonusWallets: Array.isArray(result.value.bonusWallets) ? result.value.bonusWallets : [],
            }
          } catch {
            return { kind: 'unavailable' }
          }
        }

        const fetchBalance = () => {
          if (balanceRequest !== undefined) return balanceRequest
          const request = fetchBalanceUncached().finally(() => {
            if (balanceRequest === request) balanceRequest = undefined
          })
          balanceRequest = request
          return request
        }

        const readText = async (sessionId, path) => {
          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 10_000)
          try {
            const result = await ctx.remote.workspaceFiles.read(sessionId, path, { offset: 1, limit: 1 }, controller.signal)
            return unwrapRemote(result)
          } finally {
            clearTimeout(timeout)
          }
        }

        const fetchBranch = async (sessionId) => {
          try {
            let head = await readText(sessionId, '.git/HEAD')
            if (!head) {
              const pointer = await readText(sessionId, '.git')
              if (!pointer) return null
              const match = /^gitdir:\s*(.+?)\s*$/m.exec(String(pointer.text ?? ''))
              if (!match) return null
              const gitdir = match[1].replace(/[\\/]+$/u, '')
              head = await readText(sessionId, `${gitdir}/HEAD`)
            }
            return head ? parseGitHead(head.text) : null
          } catch {
            return null
          }
        }

        const injectedWallet = {
          fetchBalance,
          subscribeRefresh: (listener) => {
            refreshListeners.add(listener)
            return () => { refreshListeners.delete(listener) }
          },
        }
        const injectedBranch = { fetchBranch }

        ctx.on('account-ui/change', () => { notifyRefresh() })
        ctx.on('account-ui/refresh', () => Promise.all(
          [...refreshListeners].map(listener => Promise.resolve(listener())),
        ).then(() => undefined))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'comfort-status',
          order: 30,
          label: () => t('settings.title'),
          locale: NS,
        }, StatusBarSettings))

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'comfort-branch',
          order: 2,
          locale: NS,
          inject: () => injectedBranch,
        }, BranchPill))
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'comfort-offpeak',
          order: 3,
          locale: NS,
        }, OffPeakPill))
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'comfort-cost',
          order: 4,
          locale: NS,
        }, CostPill))
        ctx.remoteAccess.whenAccess('account/watch', () => ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'comfort-wallet',
          order: 5,
          locale: NS,
          inject: () => injectedWallet,
        }, WalletPill)))
      },
      __test: {
        DEFAULT_PREFS,
        PRICING,
        formatCost,
        formatAmount,
        costForUsage,
        tariffAt,
        parseGitHead,
        latestTurnUsage,
        routeFromModelSelection,
      },
    }
  },
})
