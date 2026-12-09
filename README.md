<img src="site/static/race/fish/perch-640.webp" width="320" alt="A European perch, 19th century plate">

# Goût&Meunière

*Le guide (très) amateur des filets de perche lausannois.*

Friends taste the Friday lunch menus of *filets de perche* around Lausanne, rate them, and rank the restaurants in **Le Perchomètre**. This repository holds the website, **[goutetmeuniere.ch](https://goutetmeuniere.ch)**, and its infrastructure.

> Independent amateur project, no sponsor, not affiliated with Gault&Millau. Ratings are subjective opinions about a single visit, on the date shown.

## Stack

| Layer | Tech |
|---|---|
| Site | [SvelteKit](https://svelte.dev) (Svelte 5), TypeScript, Zod, see [`site/`](site/) |
| Hosting | Cloudflare Workers |
| Data | Cloudflare D1 (SQLite) via [Drizzle ORM](https://orm.drizzle.team) |
| Login | Cloudflare Access (email one-time code), token checked again by the Worker |
| Bot protection | Cloudflare Turnstile and a WAF rate limit on the public suggestion form |
| Infrastructure | [OpenTofu](https://opentofu.org) + Cloudflare provider, see [`infra/`](infra/) |
| CI/CD | GitHub Actions |
| Mail | Infomaniak kSuite |

## Repository layout

See [ARCHITECTURE.md](ARCHITECTURE.md) for a diagram.

```
.devcontainer/   Dev environment (Node, pnpm, OpenTofu, gh, Claude Code)
.github/         CI workflows (site checks and deploy, infra plan and apply)
infra/           OpenTofu: DNS, mail, DNSSEC, D1, Access, Turnstile, rate limit, bot settings
site/            The website (SvelteKit on a Cloudflare Worker)
```

## Getting started

Open the repository in the dev container, then:

```sh
cd site
pnpm install
pnpm db:migrate:local   # local SQLite copy of D1
pnpm dev                # http://localhost:5173, logged in automatically
```

Checks, roles, code map and database changes: [`site/README.md`](site/README.md). Tokens and bootstrap of the infrastructure: [`infra/README.md`](infra/README.md).

## Roles and access

- **Anonymous**: home, Le Perchomètre, restaurant list, restaurant suggestions, contact.
- **Members** log in with an email code (no password) and rate the visits they attend. **Admins** manage members, restaurants and visits. Member and admin emails live only in GitHub secrets, pushed to the Worker on each deploy.
- **Guests** rate one visit through a personal link, without an account. Only a hash of the link's token is stored.

## Le Perchomètre

Each review scores six criteria from 1 to 5, the fillets counting double. A visit's score is the mean of its reviews, a restaurant's the mean of its closed visits. The race shows each restaurant as a 19th century fish plate, with an effect for the critics' most common answer about the perches' destiny. Logic in `site/src/lib/ranking.ts` and `scores.ts`, drawing in `Race.svelte`.

## CI/CD

| Workflow | When | What |
|---|---|---|
| `site-check` | PRs touching `site/` | Lint, type check, unit tests, build |
| `site-deploy` | Push to `main` touching `site/`, or by hand | Build, migrate remote D1, deploy with Worker secrets |
| `infra-plan` | PRs touching `infra/`, Mondays, or by hand | `tofu plan` posted on the PR, weekly drift check |
| `infra-apply` | Push to `main` touching `infra/`, or by hand | `tofu apply` |

Markdown-only changes trigger nothing. Write tokens live in GitHub environments limited to `main`.

## Acknowledgments

The fish racing in the Perchomètre are 19th century plates from the [New York Public Library](https://www.nypl.org), shared in the public domain through its [Digital Collections](https://digitalcollections.nypl.org) and on [Unsplash](https://unsplash.com/@nypl). We cut them out of their paper and gave each one a lane. Thank you to the NYPL for opening these beautiful collections to everyone.

The comic speech bubble comes from a sheet by [vectorelements](https://unsplash.com/@vectorelements) on Unsplash. Thank you for sharing it.

## Contact

contact@goutetmeuniere.ch

## Licence

Code under the [MIT licence](LICENSE). Content (ratings, texts, the Goût&Meunière name and logo) all rights reserved.
