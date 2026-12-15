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
    const FX_CACHE_KEY = 'dsh.comfort.fx.v1'
    const FX_TTL_MS = 12 * 60 * 60 * 1000
    const CURRENCIES = ['USD', 'RUB', 'CNY', 'EUR']
    const BILLING_PAGE_MESSAGES = 1000
    const BILLING_MAX_PAGES = 80
    const FALLBACK_FX = {
      base: 'USD',
      rates: { USD: 1, RUB: 83.21019, CNY: 6.701737, EUR: 0.929898 },
      fetchedAt: Date.parse('2026-12-15T00:02:31Z'),
      source: 'offline snapshot',
      fallback: true,
    }

    const DEFAULT_PREFS = {
      showWallet: true,
      showCost: true,
      showTurnCost: true,
      showBranch: true,
      showOffPeak: true,
      compact: false,
      currency: 'USD',
      monthlyBudgetUsd: 0,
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
      'cost.tooltipUsdSession': 'Session in USD: {value}',
      'cost.tooltipUsdTurn': 'Turn in USD: {value}',
      'cost.tooltipCockpit': 'Monthly breakdown: Settings → Billing.',
      'billing.title': 'Billing cockpit',
      'billing.description': 'Estimated spend from the provider-reported token usage in your DSH session logs.',
      'billing.period': 'Period',
      'billing.periodMonth': 'This month',
      'billing.periodAll': 'All time',
      'billing.refresh': 'Refresh',
      'billing.loading': 'Scanning sessions…',
      'billing.loadingProgress': 'Scanning {done}/{total} sessions…',
      'billing.scanErrors': "{count} sessions couldn't be read; their usage is missing from these totals.",
      'billing.scanTruncated': 'Some sessions were too long to scan completely.',
      'billing.spendPeriod': 'Spend in this period',
      'billing.requestsCount': '{count} model replies',
      'billing.monthlyBudget': 'Monthly budget',
      'billing.budgetLabel': 'Monthly budget (USD)',
      'billing.budgetPlaceholder': 'No limit',
      'billing.budgetNone': 'Set a monthly limit to track your spend.',
      'billing.budgetUsed': '{spent} of {budget}',
      'billing.budgetRemaining': '{amount} left',
      'billing.budgetOver': '{amount} over budget',
      'billing.budgetEquivalent': '≈ {amount} in {currency}',
      'billing.cacheSavings': 'Cache savings',
      'billing.cacheSavingsHint': 'Cached input compared with uncached input.',
      'billing.offPeakSavings': 'Off-peak savings',
      'billing.offPeakSavingsHint': 'Compared with peak pricing at the same moment.',
      'billing.tokensTitle': 'Tokens',
      'billing.inputTokens': 'Uncached input',
      'billing.cacheReadTokens': 'Cache read',
      'billing.cacheWriteTokens': 'Cache write',
      'billing.outputTokens': 'Output',
      'billing.chartTitle': 'Spend over time',
      'billing.chartDaily': 'Daily spend',
      'billing.chartMonthly': 'Monthly spend',
      'billing.noUsage': 'No priced usage recorded in this period yet.',
      'billing.byModel': 'By model',
      'billing.model': 'Model',
      'billing.requests': 'Replies',
      'billing.tokens': 'Tokens',
      'billing.cost': 'Cost',
      'billing.share': 'Share',
      'billing.unpricedModels': 'Unpriced models: {models} (tokens counted, cost omitted).',
      'billing.currency': 'Display currency',
      'billing.rateLine': '1 USD = {rate} {currency} · {source} · {when}',
      'billing.ratesLive': 'live rate',
      'billing.ratesFallback': 'offline estimate',
      'billing.ratesPending': 'refreshing rate…',
      'billing.rateStale': 'cached rate',
      'billing.note': 'Estimates use provider-reported session token usage and list prices. Background memory extraction, title calls, and other auxiliary requests are not included. The off-peak schedule does not model Chinese public holidays.',
      'billing.lastUpdated': 'Scanned at {when}',
      'billing.error': 'Could not build the billing report: {message}',
      'billing.pricedRequests': '{count} replies',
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
      'cost.tooltipUsdSession': 'Сессия в USD: {value}',
      'cost.tooltipUsdTurn': 'Ход в USD: {value}',
      'cost.tooltipCockpit': 'Разбивка по месяцам: «Настройки → Центр расходов».',
      'billing.title': 'Центр расходов',
      'billing.description': 'Оценка расходов по токенам, которые провайдер сообщил в журналах сессий DSH.',
      'billing.period': 'Период',
      'billing.periodMonth': 'Этот месяц',
      'billing.periodAll': 'Всё время',
      'billing.refresh': 'Обновить',
      'billing.loading': 'Сканирую сессии…',
      'billing.loadingProgress': 'Сканирую {done}/{total} сессий…',
      'billing.scanErrors': 'Не удалось прочитать {count} сессий; их расходы отсутствуют в итогах.',
      'billing.scanTruncated': 'Некоторые сессии слишком длинные для полного сканирования.',
      'billing.spendPeriod': 'Расходы за период',
      'billing.requestsCount': '{count} ответов моделей',
      'billing.monthlyBudget': 'Месячный бюджет',
      'billing.budgetLabel': 'Месячный бюджет (USD)',
      'billing.budgetPlaceholder': 'Без лимита',
      'billing.budgetNone': 'Задайте месячный лимит, чтобы следить за расходами.',
      'billing.budgetUsed': '{spent} из {budget}',
      'billing.budgetRemaining': 'Осталось {amount}',
      'billing.budgetOver': 'Перерасход {amount}',
      'billing.budgetEquivalent': '≈ {amount} в {currency}',
      'billing.cacheSavings': 'Экономия на кэше',
      'billing.cacheSavingsHint': 'Кэшированный ввод по сравнению с обычным вводом.',
      'billing.offPeakSavings': 'Экономия на льготном тарифе',
      'billing.offPeakSavingsHint': 'По сравнению с пиковой ценой в тот же момент.',
      'billing.tokensTitle': 'Токены',
      'billing.inputTokens': 'Обычный ввод',
      'billing.cacheReadTokens': 'Чтение кэша',
      'billing.cacheWriteTokens': 'Запись кэша',
      'billing.outputTokens': 'Вывод',
      'billing.chartTitle': 'Расходы по времени',
      'billing.chartDaily': 'По дням',
      'billing.chartMonthly': 'По месяцам',
      'billing.noUsage': 'За этот период пока нет тарифицируемого использования.',
      'billing.byModel': 'По моделям',
      'billing.model': 'Модель',
      'billing.requests': 'Ответы',
      'billing.tokens': 'Токены',
      'billing.cost': 'Стоимость',
      'billing.share': 'Доля',
      'billing.unpricedModels': 'Модели без цены: {models} (токены учтены, стоимость не рассчитана).',
      'billing.currency': 'Валюта отображения',
      'billing.rateLine': '1 USD = {rate} {currency} · {source} · {when}',
      'billing.ratesLive': 'актуальный курс',
      'billing.ratesFallback': 'офлайн-оценка',
      'billing.ratesPending': 'обновляю курс…',
      'billing.rateStale': 'кэшированный курс',
      'billing.note': 'Оценка по токенам сессий и прайс-листу. Фоновое извлечение памяти, генерация заголовков и другие вспомогательные запросы не учитываются. Расписание льготного тарифа не учитывает праздники Китая.',
      'billing.lastUpdated': 'Просканировано в {when}',
      'billing.error': 'Не удалось построить отчёт: {message}',
      'billing.pricedRequests': '{count} ответов',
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

    function formatMoney(usd, currency = 'USD', rate = 1) {
      if (!Number.isFinite(usd)) return '—'
      const value = usd * (Number.isFinite(rate) && rate > 0 ? rate : 1)
      try {
        const abs = Math.abs(value)
        return new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency,
          currencyDisplay: 'narrowSymbol',
          minimumFractionDigits: 2,
          maximumFractionDigits: abs > 0 && abs < 1 ? 6 : 2,
        }).format(value)
      } catch {
        return `${currency} ${value.toFixed(6)}`
      }
    }

    function readFxCache() {
      try {
        const raw = globalThis.localStorage?.getItem(FX_CACHE_KEY)
        if (!raw) return FALLBACK_FX
        const parsed = JSON.parse(raw)
        if (!parsed || parsed.base !== 'USD' || !parsed.rates || typeof parsed.rates !== 'object') return FALLBACK_FX
        return {
          base: 'USD',
          rates: { ...FALLBACK_FX.rates, ...parsed.rates },
          fetchedAt: Number(parsed.fetchedAt) || FALLBACK_FX.fetchedAt,
          source: typeof parsed.source === 'string' ? parsed.source : FALLBACK_FX.source,
          fallback: parsed.fallback === true,
        }
      } catch {
        return FALLBACK_FX
      }
    }

    function writeFxCache(snapshot) {
      try {
        globalThis.localStorage?.setItem(FX_CACHE_KEY, JSON.stringify(snapshot))
      } catch {
        // A blocked storage backend only loses the FX cache.
      }
    }

    let fxRequest
    function fetchFxRates() {
      if (fxRequest !== undefined) return fxRequest
      if (typeof fetch !== 'function') return Promise.resolve(readFxCache())
      const request = fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' })
        .then(response => {
          if (!response.ok) throw new Error(`FX rate request failed (${response.status})`)
          return response.json()
        })
        .then(data => {
          if (!data || data.result !== 'success' || !data.rates) throw new Error('FX rate response has no rates')
          const rates = { USD: 1 }
          for (const code of CURRENCIES) {
            if (code === 'USD') continue
            const value = Number(data.rates[code])
            if (Number.isFinite(value) && value > 0) rates[code] = value
          }
          if (Object.keys(rates).length < 2) throw new Error('FX rate response has no supported currencies')
          const snapshot = {
            base: 'USD',
            rates,
            fetchedAt: Number.isFinite(Number(data.time_last_update_unix))
              ? Number(data.time_last_update_unix) * 1000
              : Date.now(),
            source: 'open.er-api.com',
            fallback: false,
          }
          writeFxCache(snapshot)
          return snapshot
        })
        .catch(() => readFxCache())
        .finally(() => {
          if (fxRequest === request) fxRequest = undefined
        })
      fxRequest = request
      return request
    }

    function useFxRates(currency) {
      const normalized = CURRENCIES.includes(currency) ? currency : 'USD'
      const [snapshot, setSnapshot] = React.useState(readFxCache)
      const [loading, setLoading] = React.useState(false)
      React.useEffect(() => {
        let active = true
        const cached = readFxCache()
        setSnapshot(cached)
        if (normalized === 'USD') {
          setLoading(false)
          return () => { active = false }
        }
        const fresh = !cached.fallback
          && Number.isFinite(cached.fetchedAt)
          && Date.now() - cached.fetchedAt <= FX_TTL_MS
          && Number.isFinite(Number(cached.rates?.[normalized]))
        if (fresh) {
          setLoading(false)
          return () => { active = false }
        }
        setLoading(true)
        void fetchFxRates().then(next => {
          if (!active) return
          setSnapshot(next)
          setLoading(false)
        }).catch(() => {
          if (active) setLoading(false)
        })
        return () => { active = false }
      }, [normalized])
      const rate = normalized === 'USD' ? 1 : Number(snapshot.rates?.[normalized])
      return {
        currency: normalized,
        rate: Number.isFinite(rate) && rate > 0 ? rate : 1,
        snapshot,
        loading,
      }
    }

    function startOfLocalMonth(now) {
      const date = new Date(now)
      return new Date(date.getFullYear(), date.getMonth(), 1).getTime()
    }

    function localDayKey(time) {
      const date = new Date(time)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }

    function localMonthKey(time) {
      const date = new Date(time)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    }

    function localDayStart(time) {
      const date = new Date(time)
      return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
    }

    function localMonthStart(time) {
      const date = new Date(time)
      return new Date(date.getFullYear(), date.getMonth(), 1).getTime()
    }

    function nextLocalDay(time) {
      const date = new Date(time)
      return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime()
    }

    function bucketLabel(start, unit) {
      const date = new Date(start)
      if (unit === 'day') return String(date.getDate())
      try {
        return new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' }).format(date)
      } catch {
        return localMonthKey(start)
      }
    }

    function usageTokensField(usage, field) {
      const value = Number(usage?.[field] ?? 0)
      return Number.isFinite(value) && value >= 0 ? value : 0
    }

    function normalizeBillingUsage(rawUsage) {
      if (!rawUsage || typeof rawUsage !== 'object') return null
      return {
        uncachedInputTokens: usageTokensField(rawUsage, 'inputTokens'),
        outputTokens: usageTokensField(rawUsage, 'outputTokens'),
        cacheReadTokens: usageTokensField(rawUsage, 'cacheReadTokens'),
        cacheWriteTokens: usageTokensField(rawUsage, 'cacheWriteTokens'),
      }
    }

    function billingEntryFinance(entry) {
      const price = isDeepSeekRoute(entry) ? PRICING[entry.model] : undefined
      if (!price) return null
      const tariff = tariffAt(entry.time)
      const costUsd = costForUsage(entry.usage, price, tariff)
      if (costUsd === null) return null
      const peakCostUsd = costForUsage(entry.usage, price, { peak: true }) ?? costUsd
      const cacheSavingsUsd = Math.max(0, usageTokensField(entry.usage, 'cacheReadTokens') * (price.input - price.cacheRead) / 1_000_000)
        * (tariff.peak === false ? 0.5 : 1)
      return {
        costUsd,
        cacheSavingsUsd,
        offPeakSavingsUsd: Math.max(0, peakCostUsd - costUsd),
        peak: tariff.peak,
      }
    }

    function dedupeBillingEntries(entries) {
      const byKey = new Map()
      for (const entry of entries ?? []) {
        if (!entry || typeof entry !== 'object' || typeof entry.key !== 'string') continue
        byKey.set(entry.key, entry)
      }
      return [...byKey.values()]
    }

    function summarizeBillingEntries(entries, from, to, bucketUnit) {
      const selected = entries.filter(entry => entry.time >= from && entry.time <= to)
      const total = {
        costUsd: 0,
        cacheSavingsUsd: 0,
        offPeakSavingsUsd: 0,
        requests: 0,
        pricedRequests: 0,
        unpricedRequests: 0,
        inputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      }
      const byModel = new Map()
      const bucketMap = new Map()
      const unpricedModels = new Set()
      for (const entry of selected) {
        const usage = entry.usage
        const inputTokens = usageTokensField(usage, 'uncachedInputTokens')
        const outputTokens = usageTokensField(usage, 'outputTokens')
        const cacheReadTokens = usageTokensField(usage, 'cacheReadTokens')
        const cacheWriteTokens = usageTokensField(usage, 'cacheWriteTokens')
        const totalTokens = inputTokens + outputTokens + cacheReadTokens + cacheWriteTokens
        total.inputTokens += inputTokens
        total.outputTokens += outputTokens
        total.cacheReadTokens += cacheReadTokens
        total.cacheWriteTokens += cacheWriteTokens
        total.totalTokens += totalTokens
        total.requests += 1
        const provider = typeof entry.provider === 'string' && entry.provider ? entry.provider : 'unknown'
        const model = typeof entry.model === 'string' && entry.model ? entry.model : 'unknown'
        const modelKey = `${provider}\u0000${model}`
        let row = byModel.get(modelKey)
        if (!row) {
          row = {
            key: modelKey,
            provider,
            model,
            requests: 0,
            pricedRequests: 0,
            unpricedRequests: 0,
            costUsd: 0,
            cacheSavingsUsd: 0,
            offPeakSavingsUsd: 0,
            inputTokens: 0,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
          }
          byModel.set(modelKey, row)
        }
        row.requests += 1
        row.inputTokens += inputTokens
        row.outputTokens += outputTokens
        row.cacheReadTokens += cacheReadTokens
        row.cacheWriteTokens += cacheWriteTokens
        row.totalTokens += totalTokens
        const finance = billingEntryFinance(entry)
        if (finance) {
          total.pricedRequests += 1
          total.costUsd += finance.costUsd
          total.cacheSavingsUsd += finance.cacheSavingsUsd
          total.offPeakSavingsUsd += finance.offPeakSavingsUsd
          row.pricedRequests += 1
          row.costUsd += finance.costUsd
          row.cacheSavingsUsd += finance.cacheSavingsUsd
          row.offPeakSavingsUsd += finance.offPeakSavingsUsd
        } else {
          total.unpricedRequests += 1
          row.unpricedRequests += 1
          unpricedModels.add(model)
        }
        if (bucketUnit === 'day' || bucketUnit === 'month') {
          const unit = bucketUnit
          const start = unit === 'day' ? localDayStart(entry.time) : localMonthStart(entry.time)
          const key = unit === 'day' ? localDayKey(entry.time) : localMonthKey(entry.time)
          let bucket = bucketMap.get(key)
          if (!bucket) {
            bucket = { key, start, label: bucketLabel(start, unit), costUsd: 0, requests: 0 }
            bucketMap.set(key, bucket)
          }
          bucket.costUsd += finance ? finance.costUsd : 0
          bucket.requests += 1
        }
      }
      let buckets = [...bucketMap.values()].sort((left, right) => left.start - right.start)
      if (bucketUnit === 'day' && from > 0) {
        const end = localDayStart(to)
        for (let time = localDayStart(from); time <= end; time = nextLocalDay(time)) {
          const key = localDayKey(time)
          if (!bucketMap.has(key)) {
            buckets.push({ key, start: time, label: bucketLabel(time, 'day'), costUsd: 0, requests: 0 })
          }
        }
        buckets.sort((left, right) => left.start - right.start)
      }
      return {
        ...total,
        byModel: [...byModel.values()].sort((left, right) => right.costUsd - left.costUsd || right.requests - left.requests),
        buckets,
        unpricedModels: [...unpricedModels].sort(),
      }
    }

    function buildBillingReport(entries, period, now) {
      const deduped = dedupeBillingEntries(entries)
      const monthStart = startOfLocalMonth(now)
      const rangeStart = period === 'all' ? 0 : monthStart
      const periodSummary = summarizeBillingEntries(deduped, rangeStart, now, period === 'all' ? 'month' : 'day')
      const monthSummary = period === 'month'
        ? periodSummary
        : summarizeBillingEntries(deduped, monthStart, now, 'day')
      return { period, now, monthStart, periodSummary, monthSummary }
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
      const fx = useFxRates(prefs.currency)
      const route = routeFromModelSelection(modelSelection)
      const price = isDeepSeekRoute(route) ? PRICING[route.model] : undefined
      const sessionCost = price && usage ? costForUsage(usage, price, tariffAt(now)) : null
      const latestTurn = latestTurnUsage(nodes)
      const turnCost = price && latestTurn ? costForUsage(latestTurn.usage, price, tariffAt(latestTurn.time)) : null
      const showSession = prefs.showCost && sessionCost !== null
      const showTurn = prefs.showTurnCost && turnCost !== null
      if (!prefs.showCost && !prefs.showTurnCost) return null
      if ((!showSession || sessionCost === 0) && (!showTurn || turnCost === 0)) return null
      const displayCurrency = fx.currency
      const displayCost = value => displayCurrency === 'USD'
        ? formatCost(value)
        : formatMoney(value, displayCurrency, fx.rate)
      const sessionText = showSession ? displayCost(sessionCost) : null
      const turnText = showTurn ? displayCost(turnCost) : null
      const parts = []
      if (showSession) parts.push(prefs.compact ? sessionText : `${t('cost.sessionShort')} ${sessionText}`)
      if (showTurn) parts.push(prefs.compact ? turnText : `${t('cost.turnShort')} ${turnText}`)
      const label = parts.join(' · ')
      const tariff = tariffAt(now)
      const titleParts = [
        t('cost.tooltipTitle'),
        t('cost.tooltipSession', { value: showSession ? sessionText : '—' }),
        t('cost.tooltipTurn', { value: showTurn ? turnText : '—' }),
        t('cost.tooltipModelTariff', { model: route?.model ?? '—', tariff: t(tariff.peak ? 'tariff.peak' : 'tariff.offPeak') }),
      ]
      if (displayCurrency !== 'USD') {
        titleParts.push(t('cost.tooltipUsdSession', { value: showSession ? formatCost(sessionCost) : '—' }))
        titleParts.push(t('cost.tooltipUsdTurn', { value: showTurn ? formatCost(turnCost) : '—' }))
      }
      titleParts.push(t('cost.tooltipEstimated'))
      titleParts.push(t('cost.tooltipCockpit'))
      const title = titleParts.join('\n')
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
          onClick: () => {
            writePrefs({ showWallet: true, showCost: true, showTurnCost: true, showBranch: true, showOffPeak: true, compact: false })
          },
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

    function BillingButton({ children, onClick, active = false, disabled = false, title }) {
      const [hovered, setHovered] = React.useState(false)
      return h('button', {
        type: 'button',
        onClick,
        disabled,
        title,
        'aria-pressed': active,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4px 9px',
          border: `1px solid ${active ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-border-l2)'}`,
          borderRadius: 8,
          background: active ? 'var(--dsw-alias-interactive-bg-hover)' : hovered && !disabled ? 'var(--dsw-alias-interactive-bg-hover)' : 'transparent',
          color: active ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
          font: 'inherit',
          fontSize: 12,
          lineHeight: '18px',
          fontWeight: active ? 550 : 400,
          opacity: disabled ? 0.45 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          whiteSpace: 'nowrap',
        },
      }, children)
    }

    function BillingSettings({ t, useSessions, scanBilling }) {
      const prefs = usePrefs()
      const fx = useFxRates(prefs.currency)
      const byId = useSessions(snapshot => snapshot.byId)
      const rows = Object.values(byId ?? {})
      const signature = rows.map(row => `${row.id}:${row.updatedAt}:${row.blank ? 1 : 0}`).sort().join('|')
      const [period, setPeriod] = React.useState('month')
      const [refreshToken, setRefreshToken] = React.useState(0)
      const [state, setState] = React.useState({ status: 'loading', progress: null, result: null, error: null })
      const [budgetInput, setBudgetInput] = React.useState(() => Number(prefs.monthlyBudgetUsd) > 0 ? String(prefs.monthlyBudgetUsd) : '')

      React.useEffect(() => {
        const controller = new AbortController()
        let active = true
        setState({ status: 'loading', progress: null, result: null, error: null })
        Promise.resolve(scanBilling(rows, {
          period,
          signal: controller.signal,
          onProgress: (done, total) => {
            if (!active) return
            setState(current => current.status === 'loading' ? { ...current, progress: { done, total } } : current)
          },
        })).then(result => {
          if (active) setState({ status: 'ready', progress: null, result, error: null })
        }).catch(error => {
          if (!active || error?.name === 'AbortError') return
          setState({ status: 'error', progress: null, result: null, error: String(error?.message ?? error) })
        })
        return () => {
          active = false
          controller.abort()
        }
      }, [period, signature, refreshToken, scanBilling])

      const report = state.status === 'ready' && state.result
        ? buildBillingReport(state.result.entries, period, state.result.scannedAt)
        : null
      const periodSummary = report?.periodSummary
      const monthSummary = report?.monthSummary
      const currency = fx.currency
      const rate = currency === 'USD' ? 1 : fx.rate
      const money = usd => currency === 'USD'
        ? formatCost(usd ?? 0)
        : formatMoney(usd ?? 0, currency, rate)
      const budgetUsd = Number(prefs.monthlyBudgetUsd) || 0
      const monthCostUsd = monthSummary?.costUsd ?? 0
      const budgetPct = budgetUsd > 0 ? Math.max(0, Math.min(100, monthCostUsd / budgetUsd * 100)) : 0
      const overBudget = budgetUsd > 0 && monthCostUsd > budgetUsd
      const periodLabel = period === 'month' ? t('billing.periodMonth') : t('billing.periodAll')
      const formatWhen = timestamp => {
        try {
          return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp))
        } catch {
          return new Date(timestamp).toLocaleString()
        }
      }
      const commitBudget = () => {
        const value = budgetInput.trim() === '' ? 0 : Number(budgetInput)
        if (Number.isFinite(value) && value >= 0) writePrefs({ monthlyBudgetUsd: value })
        else setBudgetInput(budgetUsd > 0 ? String(budgetUsd) : '')
      }
      const secondary = 'var(--dsw-alias-label-secondary)'
      const tertiary = 'var(--dsw-alias-label-tertiary)'
      const primary = 'var(--dsw-alias-label-primary)'
      const border = '1px solid var(--dsw-alias-border-l1)'
      const card = {
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: 12,
        border,
        borderRadius: 12,
        background: 'var(--dsw-alias-bg-layer-1)',
        minWidth: 0,
      }
      const section = {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: '8px 0',
        color: primary,
        fontSize: 12,
        lineHeight: '18px',
      }
      const bigNumber = { fontSize: 22, lineHeight: '28px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }

      const rateSource = fx.loading
        ? t('billing.ratesPending')
        : fx.snapshot?.fallback
          ? t('billing.ratesFallback')
          : t('billing.ratesLive')
      const rateLine = currency === 'USD'
        ? null
        : t('billing.rateLine', {
          rate: fx.rate.toFixed(4),
          currency,
          source: rateSource,
          when: formatWhen(fx.snapshot?.fetchedAt ?? Date.now()),
        })

      const toolbar = h('div', { key: 'toolbar', style: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } }, [
        h('div', { key: 'period', role: 'group', 'aria-label': t('billing.period'), style: { display: 'flex', gap: 5, alignItems: 'center' } }, [
          h(BillingButton, { key: 'month', active: period === 'month', onClick: () => setPeriod('month') }, t('billing.periodMonth')),
          h(BillingButton, { key: 'all', active: period === 'all', onClick: () => setPeriod('all') }, t('billing.periodAll')),
        ]),
        h(BillingButton, { key: 'refresh', onClick: () => setRefreshToken(token => token + 1), disabled: state.status === 'loading' }, t('billing.refresh')),
        h('label', { key: 'currency', style: { display: 'inline-flex', alignItems: 'center', gap: 6, color: secondary, marginLeft: 'auto' } }, [
          t('billing.currency'),
          h('select', {
            value: fx.currency,
            onChange: event => writePrefs({ currency: event.target.value }),
            style: {
              font: 'inherit',
              fontSize: 12,
              padding: '4px 7px',
              borderRadius: 8,
              border: '1px solid var(--dsw-alias-border-l2)',
              background: 'var(--dsw-alias-bg-base)',
              color: primary,
            },
          }, CURRENCIES.map(code => h('option', { key: code, value: code }, code))),
        ]),
      ])

      const header = h('div', { key: 'header', style: { display: 'flex', flexDirection: 'column', gap: 4 } }, [
        h('h2', { key: 'title', style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('billing.title')),
        h('p', { key: 'description', style: { margin: 0, color: secondary } }, t('billing.description')),
      ])

      if (state.status === 'loading') {
        return h('section', { style: section }, [
          header,
          toolbar,
          h('div', { key: 'loading', style: { ...card, color: secondary } }, state.progress
            ? t('billing.loadingProgress', state.progress)
            : t('billing.loading')),
        ])
      }
      if (state.status === 'error') {
        return h('section', { style: section }, [
          header,
          toolbar,
          h('div', { key: 'error', style: { ...card, color: 'var(--dsw-alias-state-error-primary)' } }, t('billing.error', { message: state.error })),
        ])
      }
      if (!report || !periodSummary || !monthSummary) {
        return h('section', { style: section }, [
          header,
          toolbar,
          h('div', { key: 'empty', style: { ...card, color: secondary } }, t('billing.noUsage')),
        ])
      }

      const spendCard = h('div', { key: 'spend', style: card }, [
        h('div', { key: 'label', style: { color: secondary } }, t('billing.spendPeriod')),
        h('div', { key: 'value', style: bigNumber }, money(periodSummary.costUsd)),
        h('div', { key: 'meta', style: { color: tertiary } }, `${periodLabel} · ${t('billing.requestsCount', { count: periodSummary.requests })}`),
      ])

      const budgetCard = h('div', { key: 'budget', style: card }, [
        h('div', { key: 'label', style: { color: secondary } }, t('billing.monthlyBudget')),
        h('label', { key: 'inputrow', style: { display: 'flex', alignItems: 'center', gap: 5 } }, [
          h('span', { key: 'dollar', style: { color: tertiary } }, '$'),
          h('input', {
            key: 'input',
            type: 'number',
            min: 0,
            step: 1,
            value: budgetInput,
            placeholder: t('billing.budgetPlaceholder'),
            'aria-label': t('billing.budgetLabel'),
            onChange: event => setBudgetInput(event.target.value),
            onBlur: commitBudget,
            onKeyDown: event => {
              if (event.key === 'Enter') event.currentTarget.blur()
            },
            style: {
              flex: '1 1 auto',
              minWidth: 80,
              width: '100%',
              boxSizing: 'border-box',
              padding: '4px 8px',
              borderRadius: 8,
              border: '1px solid var(--dsw-alias-border-l2)',
              background: 'var(--dsw-alias-bg-base)',
              color: primary,
              font: 'inherit',
            },
          }),
        ]),
        budgetUsd > 0
          ? h('div', { key: 'progress', style: { display: 'flex', flexDirection: 'column', gap: 4 } }, [
            h('div', { key: 'bar', style: { height: 6, borderRadius: 999, overflow: 'hidden', background: 'var(--dsw-alias-bg-layer-2)' } }, h('div', {
              style: {
                width: `${budgetPct}%`,
                height: '100%',
                background: overBudget ? 'var(--dsw-alias-state-error-primary)' : 'var(--dsw-alias-state-success-primary)',
              },
            })),
            h('div', { key: 'labels', style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, color: overBudget ? 'var(--dsw-alias-state-error-primary)' : secondary, fontSize: 11 } }, [
              h('span', { key: 'used' }, t('billing.budgetUsed', { spent: money(monthCostUsd), budget: money(budgetUsd) })),
              h('span', { key: 'left' }, overBudget
                ? t('billing.budgetOver', { amount: money(monthCostUsd - budgetUsd) })
                : t('billing.budgetRemaining', { amount: money(Math.max(0, budgetUsd - monthCostUsd)) })),
            ]),
          ])
          : h('div', { key: 'none', style: { color: tertiary } }, t('billing.budgetNone')),
      ])

      const savingsCard = (key, label, hint, amount) => h('div', { key, style: card }, [
        h('div', { key: 'label', style: { color: secondary } }, label),
        h('div', { key: 'value', style: { ...bigNumber, fontSize: 18, lineHeight: '24px', color: 'var(--dsw-alias-state-success-primary)' } }, money(amount)),
        h('div', { key: 'hint', style: { color: tertiary, fontSize: 11, lineHeight: '16px' } }, hint),
      ])

      const summaryGrid = h('div', { key: 'summary', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 } }, [
        spendCard,
        budgetCard,
        savingsCard('cache-savings', t('billing.cacheSavings'), t('billing.cacheSavingsHint'), periodSummary.cacheSavingsUsd),
        savingsCard('off-peak-savings', t('billing.offPeakSavings'), t('billing.offPeakSavingsHint'), periodSummary.offPeakSavingsUsd),
      ])

      const tokenItems = [
        [t('billing.inputTokens'), periodSummary.inputTokens],
        [t('billing.cacheReadTokens'), periodSummary.cacheReadTokens],
        [t('billing.cacheWriteTokens'), periodSummary.cacheWriteTokens],
        [t('billing.outputTokens'), periodSummary.outputTokens],
      ]
      const tokenBreakdown = h('div', { key: 'tokens', style: { ...card } }, [
        h('div', { key: 'label', style: { color: secondary } }, t('billing.tokensTitle')),
        h('div', { key: 'grid', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 } },
          tokenItems.map(([label, value]) => h('div', { key: label }, [
            h('div', { key: 'label', style: { color: tertiary, fontSize: 11 } }, label),
            h('div', { key: 'value', style: { color: primary, fontVariantNumeric: 'tabular-nums' } }, Number(value).toLocaleString()),
          ]))),
      ])

      const buckets = periodSummary.buckets
      const maxBucket = Math.max(0, ...buckets.map(bucket => bucket.costUsd))
      const showEvery = Math.max(1, Math.ceil(buckets.length / 8))
      const chartTitle = period === 'all' ? t('billing.chartMonthly') : t('billing.chartDaily')
      const chart = buckets.length === 0 || periodSummary.requests === 0
        ? null
        : h('div', { key: 'chart', style: card }, [
          h('div', { key: 'title', style: { color: secondary } }, t('billing.chartTitle')),
          h('div', { key: 'chart-title', style: { color: tertiary, fontSize: 11 } }, chartTitle),
          h('div', { key: 'plot', style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2, height: 110, marginTop: 4 } },
            buckets.map(bucket => h('div', {
              key: bucket.key,
              title: `${bucket.label}: ${money(bucket.costUsd)}`,
              style: {
                flex: '1 1 0',
                minWidth: 3,
                maxWidth: 80,
                height: maxBucket > 0 ? `${Math.max(2, bucket.costUsd / maxBucket * 100)}%` : '0%',
                background: 'var(--dsw-alias-state-business-primary, #5B8DEF)',
                borderRadius: '2px 2px 0 0',
                opacity: bucket.costUsd === 0 ? 0.18 : 0.9,
              },
            }))),
          h('div', { key: 'labels', style: { display: 'flex', justifyContent: 'center', gap: 2, marginTop: 3 } },
            buckets.map((bucket, index) => h('div', {
              key: bucket.key,
              style: {
                flex: '1 1 0',
                minWidth: 3,
                maxWidth: 80,
                textAlign: 'center',
                color: tertiary,
                fontSize: 10,
                lineHeight: '14px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
            }, buckets.length <= 8 || index === 0 || index === buckets.length - 1 || index % showEvery === 0 ? bucket.label : ''))),
        ])

      const modelTable = periodSummary.byModel.length === 0 ? null : h('div', { key: 'models', style: { ...card } }, [
        h('div', { key: 'title', style: { color: secondary, fontWeight: 550 } }, t('billing.byModel')),
        h('div', { key: 'scroll', style: { overflowX: 'auto' } }, h('table', { style: { width: '100%', borderCollapse: 'collapse' } }, [
          h('thead', { key: 'head' }, h('tr', null, [
            h('th', { key: 'model', scope: 'col', style: { textAlign: 'left', color: tertiary, fontWeight: 500, padding: '4px 6px', borderBottom: border } }, t('billing.model')),
            h('th', { key: 'requests', scope: 'col', style: { textAlign: 'right', color: tertiary, fontWeight: 500, padding: '4px 6px', borderBottom: border, whiteSpace: 'nowrap' } }, t('billing.requests')),
            h('th', { key: 'tokens', scope: 'col', style: { textAlign: 'right', color: tertiary, fontWeight: 500, padding: '4px 6px', borderBottom: border } }, t('billing.tokens')),
            h('th', { key: 'cost', scope: 'col', style: { textAlign: 'right', color: tertiary, fontWeight: 500, padding: '4px 6px', borderBottom: border } }, t('billing.cost')),
          ])),
          h('tbody', { key: 'body' }, periodSummary.byModel.map(row => h('tr', { key: row.key }, [
            h('td', { key: 'model', style: { padding: '5px 6px', borderBottom: border, color: primary, overflowWrap: 'anywhere' }, title: `${row.provider}/${row.model}` }, row.model),
            h('td', { key: 'requests', style: { padding: '5px 6px', borderBottom: border, textAlign: 'right', color: secondary, fontVariantNumeric: 'tabular-nums' } }, String(row.requests)),
            h('td', { key: 'tokens', style: { padding: '5px 6px', borderBottom: border, textAlign: 'right', color: secondary, fontVariantNumeric: 'tabular-nums' } }, Number(row.totalTokens).toLocaleString()),
            h('td', { key: 'cost', style: { padding: '5px 6px', borderBottom: border, textAlign: 'right', color: row.pricedRequests > 0 ? primary : tertiary, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } }, row.pricedRequests > 0 ? money(row.costUsd) : '—'),
          ]))),
        ])),
        periodSummary.unpricedModels.length > 0
          ? h('div', { key: 'unpriced', style: { color: 'var(--dsw-alias-state-warn-primary)', fontSize: 11, lineHeight: '16px' } }, t('billing.unpricedModels', { models: periodSummary.unpricedModels.join(', ') }))
          : null,
      ])

      const scanErrors = state.result.errors ?? []
      const warnings = []
      if (scanErrors.length > 0) warnings.push(t('billing.scanErrors', { count: scanErrors.length }))
      if (state.result.truncated) warnings.push(t('billing.scanTruncated'))
      const warningNote = warnings.length > 0
        ? h('div', { key: 'warnings', style: { color: 'var(--dsw-alias-state-warn-primary)', fontSize: 11, lineHeight: '16px' } }, warnings.join(' '))
        : null
      const footer = h('div', { key: 'footer', style: { display: 'flex', flexDirection: 'column', gap: 3, color: tertiary, fontSize: 11, lineHeight: '16px' } }, [
        warningNote,
        h('div', { key: 'updated' }, t('billing.lastUpdated', { when: formatWhen(state.result.scannedAt) })),
        rateLine ? h('div', { key: 'rate' }, rateLine) : null,
        h('div', { key: 'note' }, t('billing.note')),
      ])

      return h('section', { style: section }, [
        header,
        toolbar,
        summaryGrid,
        tokenBreakdown,
        chart,
        modelTable,
        footer,
      ])
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.account', 'remote.workspaceFiles', 'remote.session', 'accountUi', 'remoteAccess'],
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

        const scanBilling = async (rows, options = {}) => {
          const period = options.period === 'all' ? 'all' : 'month'
          const signal = options.signal
          const onProgress = options.onProgress
          const now = Date.now()
          const monthStart = startOfLocalMonth(now)
          const candidates = (Array.isArray(rows) ? rows : []).filter(row => row
            && !row.blank
            && (row.id ?? row.sessionId)
            && (period === 'all' || (Number(row.updatedAt) || 0) >= monthStart))
          const entries = []
          const seen = new Set()
          const errors = []
          let truncated = false
          let done = 0
          const abortError = () => {
            const error = new Error('Billing scan aborted')
            error.name = 'AbortError'
            return error
          }
          try {
            onProgress?.(0, candidates.length)
          } catch {
            // Progress reporting is best-effort.
          }
          for (const row of candidates) {
            if (signal?.aborted) throw abortError()
            const sessionId = row.id ?? row.sessionId
            const fallbackSelection = row.projectionValues?.modelSelection?.lastUsed
              ?? row.projectionValues?.modelSelection?.next
            let beforeSeq
            try {
              for (let pageIndex = 0; pageIndex < BILLING_MAX_PAGES; pageIndex += 1) {
                if (signal?.aborted) throw abortError()
                if (typeof ctx.remote?.session?.page !== 'function') throw new Error('session page Remote unavailable')
                const request = {
                  address: { kind: 'session', sessionId },
                  maxMessages: BILLING_PAGE_MESSAGES,
                  ...(beforeSeq === undefined ? {} : { beforeSeq }),
                }
                const response = await ctx.remote.session.page(request, signal)
                if (!response?.ok) {
                  errors.push({
                    sessionId,
                    message: String(response?.error?.message ?? response?.error?.code ?? 'session read failed'),
                  })
                  break
                }
                const page = response.value
                const records = Array.isArray(page?.records) ? page.records : []
                if (records.length === 0) break
                for (const record of records) {
                  const event = record?.event
                  if (!event || event.type !== 'assistant/message') continue
                  if (typeof event.time !== 'number' || !(event.time >= monthStart || period === 'all')) continue
                  const message = event.data?.message
                  const usage = normalizeBillingUsage(event.data?.usage)
                  if (!message || !usage) continue
                  const totalTokens = usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens
                  if (totalTokens <= 0) continue
                  const source = message.source
                  const provider = typeof source?.provider === 'string' && source.provider
                    ? source.provider
                    : fallbackSelection?.provider
                  const model = typeof source?.model === 'string' && source.model
                    ? source.model
                    : fallbackSelection?.model
                  const messageId = typeof message.id === 'string' && message.id ? message.id : undefined
                  const key = messageId !== undefined
                    ? `message:${messageId}`
                    : `session:${sessionId}:${event.seq}`
                  if (seen.has(key)) continue
                  seen.add(key)
                  entries.push({
                    key,
                    sessionId,
                    eventSeq: event.seq,
                    time: event.time,
                    provider: provider ?? 'unknown',
                    model: model ?? 'unknown',
                    usage,
                  })
                }
                const oldestTime = typeof records[0]?.event?.time === 'number' ? records[0].event.time : undefined
                if (period === 'month' && oldestTime !== undefined && oldestTime < monthStart) break
                if (!page.hasMore) break
                const firstSeq = records[0]?.event?.seq
                if (typeof firstSeq !== 'number' || firstSeq <= 0 || firstSeq === beforeSeq) {
                  errors.push({ sessionId, message: 'session history cursor made no progress' })
                  break
                }
                beforeSeq = firstSeq
                if (pageIndex === BILLING_MAX_PAGES - 1) truncated = true
              }
            } catch (error) {
              if (error?.name === 'AbortError' || signal?.aborted) throw error
              errors.push({ sessionId, message: String(error?.message ?? error) })
            }
            done += 1
            try {
              onProgress?.(done, candidates.length)
            } catch {
              // Progress reporting is best-effort.
            }
          }
          return { entries, errors, scannedSessions: candidates.length, scannedAt: now, truncated }
        }

        const injectedWallet = {
          fetchBalance,
          subscribeRefresh: (listener) => {
            refreshListeners.add(listener)
            return () => { refreshListeners.delete(listener) }
          },
        }
        const injectedBranch = { fetchBranch }
        const injectedBilling = { scanBilling }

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
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'comfort-billing',
          order: 31,
          label: () => t('billing.title'),
          locale: NS,
          inject: () => injectedBilling,
        }, BillingSettings))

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
        formatMoney,
        startOfLocalMonth,
        normalizeBillingUsage,
        billingEntryFinance,
        dedupeBillingEntries,
        summarizeBillingEntries,
        buildBillingReport,
        FALLBACK_FX,
      },
    }
  },
})
