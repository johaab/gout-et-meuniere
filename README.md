# Goût&Meunière

*Le guide (très) amateur des filets de perche lausannois.*

A group of friends meets on Fridays to taste the *filets de perche* lunch menus served around Lausanne, and rates each one with **Le Perchomètre**: fish quality, sides, quantity, value and service.

This repository hosts the website: **[goutetmeuniere.ch](https://goutetmeuniere.ch)** *(coming soon)*.

> Independent amateur project. We pay for our own meals and are not sponsored by any restaurant.
> Not affiliated with Gault&Millau. Ratings are subjective opinions about a single visit, on the date shown.

## Stack

| Layer | Tech |
|---|---|
| Site & form | [Astro](https://astro.build) + Svelte islands, TypeScript |
| Hosting | Cloudflare Workers (static assets + server routes) |
| Data | Cloudflare D1 (SQLite) via Drizzle ORM |
| Auth (tasters only) | Cloudflare Access |
| Infrastructure | [OpenTofu](https://opentofu.org) + Cloudflare provider, see [`infra/`](infra/) |
| Mail | Infomaniak kSuite |

## Repository layout

```
.devcontainer/   Dev environment (Node, pnpm, OpenTofu, gh, Claude Code)
infra/           OpenTofu: DNS, zone settings, (later) D1, R2, Access
site/            Website (Cloudflare Worker, static assets for now)
```

The application code will come next.

## Contact

contact@goutetmeuniere.ch
