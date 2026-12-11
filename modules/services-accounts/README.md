# Services & Accounts (`services-accounts`)

An independently installable native module for **Vebdash** (based on Yuvomi) to organize digital services, multiple accounts per provider, subscription plans, recurring costs grouped by currency, upcoming renewals, and student benefits or promotional credits.

- **Module ID:** `services-accounts`
- **Swedish name:** Tjänster & konton
- **Version:** `1.0.0`
- **Default locale:** `sv` (complete Swedish and English translations included)
- **Default currency:** `SEK`

## Installation in Vebdash

1. Ensure web module installation is enabled in your Vebdash / Yuvomi environment (`MODULES_ALLOW_WEB_INSTALL=true`).
2. Open **Vebdash → Settings → Modules → Add custom module → ZIP upload**.
3. Upload `vebdash-services-accounts-1.0.0.zip`.
4. Review and approve/enable the module in Vebdash's module settings.
5. Optionally enable any of the three dashboard widgets (**Favorite Services**, **Upcoming Renewals**, **Subscription Costs**).

## Included Files

```text
services-accounts/
  module.json
  index.js
  store.js
  style.css
  settings.js
  widgets/favorites.js
  widgets/renewals.js
  widgets/costs.js
  locales/sv.json
  locales/en.json
  README.md
```

## Capabilities

- **Overview & Statistics:** Calculated counts for active services, accounts, upcoming/overdue renewals, active benefits, and recurring costs strictly grouped by currency (monthly and annualized equivalents without silent currency conversion).
- **Provider Registry & Custom Providers:** Quick presets for GitHub, Vercel, Netlify, Cloudflare, Supabase, Shopify, OpenAI, Google AI Studio, Anthropic, Notion, Composio, Firecrawl, and SerpAPI, plus full support for any custom provider.
- **Multiple Accounts per Provider:** Track separate personal, team, or organization accounts per service with labels, identifiers/handles, roles, plans, billing cycles, renewal dates, auto-renew flags, and direct links.
- **Student Benefits & Promotional Credits:** Track expiration dates, credit values, re-verification flags, and linked services/accounts.
- **Full CRUD & Views:** Create, edit, archive, restore, and delete records; live search, category/status/billing/favorite filtering, sorting, and Table or Card views.
- **Custom Categories & JSON Backup:** Create and delete custom categories; export and import versioned JSON backups (merge or replace mode) with automatic stripping of disallowed secret field names.
- **Three Native Dashboard Widgets:**
  - `widgets/favorites.js` — Favorite Services with direct dashboard links.
  - `widgets/renewals.js` — Upcoming Renewals and benefit expiration dates.
  - `widgets/costs.js` — Recurring Subscription Costs grouped by currency.

## Security & Browser-Local Storage Limitations

- **Never store secrets:** Do not enter passwords, API keys, client secrets, cookies, or access tokens in any field or note. JSON imports automatically strip common secret key names.
- **Browser-local storage:** Data is persisted in `window.localStorage` under a versioned, user-ID namespaced key (`vebdash.ext.services-accounts.v1.user.<userId>`).
- **Important limitations:** Browser-local storage is **not encrypted**, **not server-authorized**, and **not synchronized across devices or browsers**. Use the built-in JSON export to back up or transfer your records between devices.
