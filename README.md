<img src="site/static/race/fish/perch-640.webp" width="320" alt="A European perch, 19th century plate">

# Goût&Meunière

*Le guide (très) amateur des filets de perche lausannois.*

A group of friends meets on Fridays to taste the *filets de perche* lunch menus served around Lausanne, and rates each one: fish, fries, sides, quantity, value for money and service, with a fish score from 1 to 5. The results will feed **Le Perchomètre**, a public ranking of the restaurants.

This repository hosts the website: **[goutetmeuniere.ch](https://goutetmeuniere.ch)**.

> Independent amateur project. We pay for our own meals and are not sponsored by any restaurant.
> Not affiliated with Gault&Millau. Ratings are subjective opinions about a single visit, on the date shown.

## How it works

- **Members** log in with a one-time code sent by email (no password), then pick a public nickname.
- A member prepares a **visit** (restaurant, date, menu, participants) as a draft, opens it on the day, and everyone attending gives their **avis**. Closing the visit freezes it.
- Each member sees their own avis only. **Admins** see everything, manage members, restaurants and visits.
- Anonymous visitors see the home page, Le Perchomètre and the restaurant list, and can suggest a restaurant.

## Stack

| Layer | Tech |
|---|---|
| Site | [SvelteKit](https://svelte.dev) (Svelte 5), TypeScript, see [`site/`](site/) |
| Hosting | Cloudflare Workers |
| Data | Cloudflare D1 (SQLite) via [Drizzle ORM](https://orm.drizzle.team) |
| Login | Cloudflare Access (email one-time code) |
| Bot protection | Cloudflare Turnstile and a WAF rate limit on the public suggestion form |
| Infrastructure | [OpenTofu](https://opentofu.org) + Cloudflare provider, see [`infra/`](infra/) |
| CI/CD | GitHub Actions: checks on pull requests, deploy and infra apply on `main` |
| Mail | Infomaniak kSuite |

## Repository layout

See [ARCHITECTURE.md](ARCHITECTURE.md) for a diagram.


```
.devcontainer/   Dev environment (Node, pnpm, OpenTofu, gh, Claude Code)
.github/         CI workflows (site checks and deploy, infra plan and apply)
infra/           OpenTofu: DNS, mail records, DNSSEC, D1, Cloudflare Access, Turnstile, rate limit
site/            The website (SvelteKit on a Cloudflare Worker)
```

## Thanks

The fish racing in the Perchomètre are 19th century plates from the [New York Public Library](https://www.nypl.org), shared in the public domain through its [Digital Collections](https://digitalcollections.nypl.org) and on [Unsplash](https://unsplash.com/@nypl). We cut them out of their paper and gave each one a lane. Thank you to the NYPL for opening these beautiful collections to everyone.

The comic speech bubble comes from a sheet by [vectorelements](https://unsplash.com/@vectorelements) on Unsplash. Thank you for sharing it.

## Contact

contact@goutetmeuniere.ch

## Licence

Code under the [MIT licence](LICENSE). Content (ratings, texts, the Goût&Meunière name and logo) all rights reserved.
