# Goût&Meunière

<div align="center">

<img src=".github/readme/perch.webp" width="100%" alt="A European perch, 19th century plate from the New York Public Library">

*Le guide (très) amateur des filets de perche lausannois.*

**[goutetmeuniere.ch](https://goutetmeuniere.ch)**

</div>

## Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Security](#security)
- [How to Contribute?](#how-to-contribute)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Author](#author)

## About

This repository holds the website and its infrastructure. Members prepare a visit, everyone at the table rates the plate on their phone, and closed visits feed a public ranking drawn as a fish race. The site is in French, the code and docs in English.

> Independent amateur project, no sponsor, not affiliated with Gault&Millau. Ratings are subjective opinions about a single visit, on the date shown.

## Features

| Feature | Description |
|---|---|
| Le Perchomètre | Public ranking as a fish race. Each review scores the plate from 1 to 5, the fillets counting double, and the site adds the price and the perches' provenance. A visit's score is the mean of its reviews, a restaurant's the mean of its closed visits. Each fish shows the critics' most common answer about the perches' destiny |
| Visits | Draft, opened on the day, closed by its organiser to freeze it. Restaurant, date, menu, price and participants |
| Reviews | Scores, would return, a comment and the destiny question, editable until the visit closes |
| Reminders | A daily email to members whose review is awaited, 2 and 5 days after the lunch then weekly |
| Guests | A friend without an account rates one visit through a personal link |
| Restaurants | Public list and OpenStreetMap map, suggestions from anyone (bot check and rate limit), reviewed by admins |
| Administration | Members, nicknames, deactivation, suggestions and a to-do list of what needs attention |

## Tech Stack

| Layer | Tech |
|---|---|
| Site | [SvelteKit](https://svelte.dev) (Svelte 5), TypeScript, Zod |
| Hosting | Cloudflare Workers |
| Data | Cloudflare D1 (SQLite) via [Drizzle ORM](https://orm.drizzle.team) |
| Login | Cloudflare Access (email one-time code) |
| Bot protection | Cloudflare Turnstile, WAF rate limit |
| Infrastructure | [OpenTofu](https://opentofu.org) + Cloudflare provider |
| CI/CD | GitHub Actions |
| Mail | Infomaniak kSuite |

## Architecture

```mermaid
flowchart LR
    subgraph cf[Cloudflare]
        subgraph protect[Protections]
            access[Access login on private pages]
            waf[WAF rate limit]
        end
        protect --> worker[Worker: SvelteKit app]
        cron[Cron trigger, daily] --> worker
        worker --> d1[(D1 database, EU)]
        worker --> turnstile[Turnstile API]
    end
    worker -->|review reminders| smtp[SMTP server]
    worker -->|restaurant coordinates| nominatim[Nominatim geocoder]
    gh[GitHub Actions] -->|deploy, migrations| worker
    gh -->|OpenTofu| protect
```

[ARCHITECTURE.md](ARCHITECTURE.md) details the pieces, down to the server modules, and who reaches which pages.

## Project Structure

```
.devcontainer/   Dev environment (Node, pnpm, OpenTofu, gh, Claude Code)
.github/         CI (checks and plan on every PR, one required gate) and CD (apply and deploy on main)
infra/           OpenTofu: DNS, mail, DNSSEC, D1, Access, Turnstile, rate limit, bot settings
site/
  src/routes/          Pages and their form actions
  src/lib/components/  Shared UI, including the race (Race.svelte)
  src/lib/server/      Database, validation, permissions, login check
  src/lib/             Ranking and scores, fish data, labels
  drizzle/             SQL migrations
  static/race/         Fish plates and race decorations
```

More in [`site/README.md`](site/README.md) and [`infra/README.md`](infra/README.md).

## Getting Started

Open the repository in the dev container (VS Code or any Dev Containers client), then:

```sh
cd site
pnpm install
pnpm db:migrate:local   # local SQLite copy of D1
pnpm dev                # http://localhost:5173, logged in automatically
```

`/dev/pages` shows every page at phone and desktop sizes and switches between visitor, member and admin. Checks:

```sh
pnpm lint    # Prettier and ESLint
pnpm check   # types
pnpm test    # unit tests
```

## Configuration

Values live in GitHub secrets and variables, never in the repository. Names only:

| Name | Where | Used for |
|---|---|---|
| `MEMBER_EMAILS`, `ADMIN_EMAILS` | Repo secrets | Who may log in, pushed to the Worker and to Access |
| `TURNSTILE_SECRET` | `site` environment | Bot check of the suggestion form |
| `SMTP_USER`, `SMTP_PASSWORD` | `site` environment | Mailbox sending the review reminders as `no-reply@`, via `SMTP_HOST` in `site/wrangler.jsonc` |
| `CLOUDFLARE_API_TOKEN` | `site` and `infra` environments | Deploys, and `tofu apply` |
| `CLOUDFLARE_API_TOKEN_RO`, `R2_*_RO` | Repo secrets | `tofu plan` on pull requests |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | `infra` environment | OpenTofu state in R2 |
| `CLOUDFLARE_ACCOUNT_ID` | Repo variable | Wrangler |

Worker bindings (D1, Turnstile site key) are in `site/wrangler.jsonc`. Locally, tokens go in `.envrc`. Token permissions and the one-time bootstrap: [`infra/README.md`](infra/README.md).

## Security

- **Login**: Cloudflare Access asks for an email code on private paths, and the Worker verifies the Access token again in `hooks.server.ts`. Protected paths are listed in both places and must stay in sync.
- **Permissions**: who may manage, rate or see what lives in `site/src/lib/server/rules.ts`, with unit tests.
- **Guests**: a link per guest and visit, only its SHA-256 hash is stored, renewing it revokes the old one.
- **Personal data**: the lists of allowed emails exist only in GitHub secrets, never in the repository. A member's email is stored for login and shown to admins only, guests have none.
- **Public form**: Turnstile, an edge rate limit, a cap on pending suggestions and their deletion after a retention period.
- **Secrets in CI**: write tokens sit in GitHub environments limited to `main`, and are passed only to the steps that need them.
- **Bots**: AI training crawlers are disallowed in the managed robots.txt, search engines are allowed.
- **Dependencies**: [Renovate](https://docs.renovatebot.com) opens grouped update PRs on Sunday afternoons ([`renovate.json`](renovate.json)). Versions younger than 14 days are skipped, like pnpm does (`site/pnpm-workspace.yaml`). Non-major updates merge themselves through GitHub auto-merge once « CI / gate » is green, major versions and `infra/` wait for a human.

## How to Contribute?

This is a friends' project, but issues and pull requests are welcome.

1. Branch from `main`, one topic per branch.
2. Commit with [Conventional Commits](https://www.conventionalcommits.org), e.g. `feat(site): add restaurant map`.
3. Run `pnpm lint`, `pnpm check` and `pnpm test` in `site/`.
4. Open a pull request. Checks run on it, merging to `main` deploys.

## License

Code under the [MIT licence](LICENSE). Content (ratings, texts, the Goût&Meunière name and logo) all rights reserved.

## Acknowledgements

The fish racing in the Perchomètre are 19th century plates from the [New York Public Library](https://www.nypl.org), shared in the public domain through its [Digital Collections](https://digitalcollections.nypl.org) and on [Unsplash](https://unsplash.com/@nypl). We cut them out of their paper and gave each one a lane. Thank you to the NYPL for opening these beautiful collections to everyone.

The comic speech bubble comes from a sheet by [vectorelements](https://unsplash.com/@vectorelements) on Unsplash. Thank you for sharing it.

## Author

Built by [johaab](https://github.com/johaab), with the Goût&Meunière tasting crew.

Contact: contact@goutetmeuniere.ch
