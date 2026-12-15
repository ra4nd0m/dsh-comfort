# Status bar comfort

Adds optional readings beside DSH's composer statistics, a **Settings → Status bar** page to control them, and a **Settings → Billing cockpit** usage ledger.

## Readings

- **Wallet** — DeepSeek topped-up wallet balance, falling back to granted credit if no topped-up wallet exists. Uses the existing `account.getBalance` Remote. Hidden while signed out or unavailable.
- **Cost** — estimated session and current-turn cost from provider-reported token counts. Uses DeepSeek list prices (peak rates) and halves them during the official off-peak window.
- **Git branch** — reads `.git/HEAD` through the existing workspace-files Remote, including the `.git` file pointer used by ordinary worktrees. Hidden outside a Git repository.
- **Off-peak** — shows whether the current DeepSeek tariff is peak or off-peak and the countdown to the next change.

## Settings

**Settings → Status bar** turns each reading on or off, switches compact mode, and resets defaults. Preferences are stored in browser `localStorage` for this UI origin. The built-in activity and usage pills continue to follow **Settings → Chat → Performance usage**.

Compact mode shortens cost and tariff readings (amounts without labels, no tariff countdown) and hides the wallet and cost icons.

## Billing cockpit

**Settings → Billing cockpit** scans the token usage recorded in your DSH session logs and shows:

- estimated spend for **this month** or **all time**;
- a **monthly budget** in USD with a progress bar, remaining/over-budget amount, and an editable target;
- **cache savings** and **off-peak savings** estimates;
- uncached-input, cache-read, cache-write, and output token counts;
- a daily (this month) or monthly (all time) spend chart;
- a per-model breakdown with replies, tokens, and cost;
- a display-currency switcher (USD, RUB, CNY, EUR).

The display currency is stored with the other comfort preferences and also changes the session/turn cost pills. Exchange rates come from `open.er-api.com` (fetched in the browser and cached for 12 hours); if the request fails, an offline snapshot is used and labelled as such. The monthly budget is stored in USD regardless of display currency.

The scan uses the existing `session.page` Remote and reads durable `assistant/message` usage. Inherited copies of forked/rewound messages are deduplicated by message id. No prompts, responses, tool arguments, or file contents are displayed. Background auxiliary requests (memory extraction, title generation, and similar) are not in the session logs and are excluded; provider-side retry attempts that never produced an `assistant/message` are also not counted. Token/price estimates are not billing records.

## Pricing assumptions

DeepSeek list prices in USD per million tokens, matching the local Reasonix configuration:

| model family | uncached input | cache read | output |
|---|---:|---:|---:|
| `deepseek-flash` / `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` | 0.30 | 0.006 | 1.20 |
| `deepseek-v4-pro` | 1.32 | 0.044 | 3.96 |

Cache writes are priced at the uncached-input rate. Peak/off-peak follows the published schedule: peak is 01:00–04:00 and 06:00–10:00 UTC, Monday through Friday; all other hours are off-peak. The period is halved during off-peak. **Chinese public holidays are not modeled** by this first version.

Costs are estimates, not billing records. They use the latest known model on a session and the current tariff for the session total; a session that switched models or spans tariff boundaries is approximate. Background memory extraction calls are not part of session token accounting.

## Limitations

- Wallet and pricing are DeepSeek-account specific. Other providers hide the wallet/tariff readings.
- Branch reads poll; they are not a live filesystem watcher. Click the branch pill to refresh immediately.
- Billing scans session history in the browser when the page opens and when you press **Refresh**. A long session or many sessions can take a few seconds; a session scan is capped at 80 history pages and reports truncation rather than spinning forever.
- Per-model and per-day breakdowns use event timestamps and the model recorded on each assistant message. The all-time view still shows the current month's budget progress separately.
- This is client-only. It adds no model context and does not affect the prompt or KV cache.
