# kalipto-bio

Personal portfolio, biography, and security lab for **Van Sokunvisal
(Kalipto)** — cybersecurity, UX/UI design, applied AI, and automation.

**Live at [kaliptosal.com](https://kaliptosal.com)**

[![CI](https://github.com/kaliptozzsal-max/kalipto-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/kaliptozzsal-max/kalipto-bio/actions/workflows/ci.yml)
[![CodeQL](https://github.com/kaliptozzsal-max/kalipto-bio/actions/workflows/codeql.yml/badge.svg)](https://github.com/kaliptozzsal-max/kalipto-bio/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0a84ff.svg)](LICENSE)

---

## Overview

One Next.js application wearing several hats:

| Route       | What it is                                                                |
| ----------- | ------------------------------------------------------------------------- |
| `/`         | Display homepage — hero, services, projects, about, contact.              |
| `/bio`      | Long-form biography — skills, methodology, personal archive, contact.      |
| `/notes`    | MDX notes with RSS, Atom, and JSON feeds.                                 |
| `/open-source` | Repositories pulled from the GitHub API.                              |
| `/tools`    | Browser-utility suite (JWT, UUID, regex, hash, timestamp, …).             |
| `/challenge`, `/arcade`, `/void` | CTF-style puzzles and easter eggs.                     |
| `/soc`      | Mock SOC dashboard (react-recharts, world map, risk matrix) — a study aid, not a product. |
| `/admin`    | Session-authenticated content/settings dashboard backed by Redis.         |

Two principles shape the code, and both are worth knowing before changing
anything:

**Content is factual.** No invented projects, statistics, job history or
credentials. Where there is nothing real to show, the relevant section hides
itself rather than displaying placeholders.

**Features degrade instead of breaking.** No environment variable is required
to build or run. Unset delivery tokens make the contact form fall back to a
direct-message hint; unset Redis hides dashboard-only features. This is why CI
can run a production build with no secrets configured.

## Security architecture

The hardening is layered on purpose — no single trick is treated as a
boundary:

- **Edge request filter** (`src/proxy.ts`, Next.js 16 proxy): refuses known
  scraper user agents and empty UAs, answers scanner paths (`/.env`,
  `/wp-admin`, …) with 404s, blocks cross-site state-changing API calls at the
  edge, enforces the admin session guard, honours dashboard route-visibility
  settings, and records visitor logs.
- **Public API hardening**: contact POSTs require a first-party client header
  (`src/lib/api-client-header.ts`) plus an origin check, coarse rate limiting,
  a honeypot field, and shared client/server validation.
- **Anti-inspect guard** (`src/components/util/InspectGuard.tsx`): in
  production, right-click and DevTools keyboard shortcuts are suppressed on
  public routes — `/admin` stays exempt so the dashboard remains debuggable.
  This is cosmetic deterrence for casual visitors, never a security boundary.
- **URL shuffler** (`src/components/util/UrlShuffler.tsx`): the address bar
  rewrites to a fresh random path every 60 ms via `history.replaceState`, so
  shared URLs reveal nothing; unmatched paths fall back to the homepage.
- **Admin auth**: signed session cookie (24 h), login rate limiter
  (10 attempts / 15 min), and a defence-in-depth re-check inside every
  `/api/admin/*` handler.
- **Headers and scanning**: CSP and hardening headers from `next.config.ts`,
  `/.well-known/security.txt`, CodeQL scanning, and Dependabot on both npm and
  Actions. Vulnerability reports follow [SECURITY.md](SECURITY.md).

## Tech stack

| Layer      | Choice                                    |
| ---------- | ----------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)        |
| Language   | TypeScript (strict)                       |
| Styling    | Tailwind CSS v4                           |
| Animation  | Framer Motion                             |
| Charts/map | Recharts, react-simple-maps               |
| State/data | Upstash Redis (settings, logs, rate limits) |
| Content    | MDX, `gray-matter`, Shiki                 |
| Fonts      | Inter, Kanit, JetBrains Mono — self-hosted |
| Icons      | `react-icons` plus hand-rolled inline SVG |
| Hosting    | Vercel                                    |

A few decisions that look unusual on purpose, each documented in the file where
it applies:

- **One first-viewport font family.** Any font used by text in the first
  viewport is fetched at the highest priority, ahead of scripts. A second
  display face cost ~34 KB of critical-path bytes, so most headings get their
  character from weight and tracking instead (the display homepage loads its
  own Kanit faces for its own text).
- **Inter is self-hosted in the stylesheet, not via `next/font`.** `next/font`
  emits its `@font-face` rules as a second render-blocking stylesheet, which
  cost roughly 600 ms of LCP on throttled mobile.
- **Ambient background motion is CSS, not Framer Motion.** A JavaScript
  animation loop that never ends occupies the main thread for the life of the
  page — Framer Motion drives everything the user triggers.
- **CSS inlining is off.** It made the compressed HTML ~38 KB larger while
  saving a ~13 KB stylesheet.

## Getting started

Requires **Node 20.9 or newer** (Next.js 16's floor) and npm.

```bash
git clone https://github.com/kaliptozzsal-max/kalipto-bio.git
cd kalipto-bio
npm ci
cp .env.example .env.local   # optional — see Configuration
npm run dev
```

Open <http://localhost:3000>.

`npm ci` rather than `npm install`: it installs exactly what the lockfile
specifies, which is what CI does too.

## Configuration

Every value is optional for building and running the site. Put real values in
`.env.local`, which is git-ignored.

> **`.env.example` is committed.** It is the template. Never put real values in
> it.

| Variable                 | Purpose                                                        |
| ------------------------ | -------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Canonical origin. Defaults to the production URL.               |
| `TELEGRAM_BOT_TOKEN`     | From [@BotFather](https://t.me/BotFather). Contact delivery.     |
| `TELEGRAM_CHAT_ID`       | Your chat id — see `npm run telegram:chat-id`.                  |
| `RESEND_API_KEY`         | Optional email delivery alongside Telegram.                     |
| `CONTACT_FROM_EMAIL`     | Sender on a domain verified with your mail provider.            |
| `CONTACT_TO_EMAIL`       | Recipient. Defaults to the address in `src/data/site.ts`.       |
| `GITHUB_TOKEN`           | Raises the GitHub API rate limit from 60 to 5,000 requests/hour. |
| `ADMIN_PASSWORD`         | Password for the `/admin` dashboard login.                      |
| `SESSION_SECRET`         | Signs the admin session cookie. Set a long random string.       |
| `UPSTASH_REDIS_REST_URL` | Redis REST endpoint for settings, logs, and rate limits.        |
| `UPSTASH_REDIS_REST_TOKEN` | Its token.                                                    |
| `VOID_SESSION_SECRET`    | Optional; signs `/void` challenge cookies (falls back safely).  |

Public, non-secret configuration lives in [`src/data/site.ts`](src/data/site.ts):
name, roles, location, contact channels, and `githubUsername` — the value that
feeds the open-source surface.

### Telegram setup

1. Message [@BotFather](https://t.me/BotFather) and send `/newbot`
2. Put the token in `.env.local` as `TELEGRAM_BOT_TOKEN`
3. Open your bot, press **Start**, send it any message — a bot cannot message
   you until you have messaged it first
4. Run `npm run telegram:chat-id` and copy the printed id into `.env.local`

## Development

| Command                     | What it does                                |
| --------------------------- | ------------------------------------------- |
| `npm run dev`               | Dev server with hot reload                  |
| `npm run build`             | Production build                            |
| `npm start`                 | Serve the production build                  |
| `npm run lint`              | ESLint                                      |
| `npm run typecheck`         | `tsc --noEmit`                              |
| `npm run verify`            | Lint, typecheck and build — the CI gate      |
| `npm run note -- "Title"`   | Scaffold a new note                         |
| `npm run telegram:chat-id`  | Print chat ids your bot can reach           |

Run `npm run verify` before pushing; it is exactly what CI enforces.

Verification beyond the build is a set of Playwright suites (admin flows, CTF,
URL shuffler, hero, SOC dashboard, full-page audit) that run against a local
dev server or the live site. They live alongside this project as local
harnesses rather than in the repository, because they encode environment-specific
credentials.

### Project structure

```
src/
├── app/
│   ├── page.tsx               display homepage
│   ├── (site)/                bio, notes, tools, challenge, open-source, …
│   ├── admin/                 login + dashboard panel (session-guarded)
│   ├── soc/                   mock SOC console route
│   └── api/                   contact, admin, challenge, void endpoints
├── components/
│   ├── jack/                  display homepage sections (hero, services, …)
│   ├── sections/              biography-page sections (about, skills, …)
│   ├── soc/                   SOC dashboard components
│   ├── util/                  URL shuffler, visibility flag, inspect guard
│   └── ui/                    button, card, icons, command palette, …
├── content/notes/             MDX notes (`_`-prefixed files are ignored)
├── data/                      site config, translations, memories
├── lib/                       Redis settings, auth, api security, Telegram
└── proxy.ts                   edge request filter (Next.js 16 proxy)
```

### Writing a note

```bash
npm run note -- "What I learned about Docker networking"
```

Creates `src/content/notes/<slug>.mdx` with today's date, as a draft. Drafts are
reachable by URL and marked `noindex`, but stay out of the listing, RSS feed and
sitemap. Set `draft: false` to publish. `src/content/notes/_template.mdx`
documents every frontmatter field.

## Deployment

Deployed on **Vercel**, which builds and promotes automatically on every push to
`main`.

To deploy your own copy:

1. Import the repository into Vercel — the framework is detected automatically,
   so no build settings are needed
2. Add any environment variables from the table above under **Settings →
   Environment Variables**. Local `.env.local` is not uploaded.
3. Add your domain under **Settings → Domains**

Two things worth checking:

- If you use `www`, make sure it is the **primary** domain. If the apex is
  primary instead, Vercel redirects `www` → apex and every canonical URL becomes
  a redirect.
- Update `siteConfig.url` in `src/data/site.ts` to your own host. It is the
  source for canonical tags, Open Graph URLs, the sitemap and the RSS feed —
  pointing at a domain you do not control tells search engines someone else owns
  your content.

## Contributing

It is a personal site, so feature requests may not be taken up — but bug reports
and corrections are genuinely welcome. Issue forms and a pull request checklist
are provided.

Security vulnerabilities: please follow [SECURITY.md](SECURITY.md) rather than
opening a public issue.

## License

[MIT](LICENSE) © 2026 Kalipto

The code is free to reuse. Please replace the personal content — name, contact
details, notes and the copy in `src/data/` — with your own.
