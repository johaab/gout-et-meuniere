# site/

The website: **SvelteKit** (Svelte 5) on a Cloudflare Worker, data in **D1** via **Drizzle**. Pages in French, code in English.

## Local development

```sh
pnpm install
pnpm db:migrate:local   # local SQLite copy of D1 (in .wrangler/)
pnpm dev                # http://localhost:5173
```

- Locally there is no Cloudflare Access: you are logged in automatically.
- **http://localhost:5173/dev/pages** shows every page at phone and desktop sizes, and switches the role you see the site as: anonymous visitor, member or admin. Dev only, 404 in production.

## Checks

```sh
pnpm lint    # Prettier and ESLint
pnpm check   # types
pnpm test    # unit tests for the pure logic (dates, validation, permissions)
```

## Access and roles

- **Cloudflare Access** asks for the email code on `/visits`, `/me`, `/admin` and `/restaurants` (see `infra/access.tf`). The Worker verifies its token again in `src/hooks.server.ts`.
- **Members**: emails in the `MEMBER_EMAILS` GitHub secret (comma-separated). **Admins**: `ADMIN_EMAILS`. Both are pushed to the Worker as secrets on each deploy, with `TURNSTILE_SECRET` (bot check of the public suggestion form), so removing someone takes effect on their next request.
- Permission rules (who manages a visit, who may rate, who sees a draft) live in `src/lib/server/rules.ts`.

## Code map

| Where                 | What                                                           |
| --------------------- | -------------------------------------------------------------- |
| `src/routes/`         | Pages and their form actions                                   |
| `src/lib/components/` | Shared UI (forms, action bar, icons…)                          |
| `src/lib/server/`     | Database, validation (Zod), permissions, login check           |
| `src/lib/labels.ts`   | French labels, date and text helpers                           |
| `src/app.css`         | Design tokens (colours, spacing, type scale) and shared styles |
| `drizzle/`            | SQL migrations                                                 |

## Database changes

1. Edit `src/lib/server/db/schema.ts`
2. `pnpm db:generate --name <what-changed>`: writes SQL to `drizzle/`
3. `pnpm db:migrate:local`, then commit the SQL. CI applies it to D1 before deploying.

- `pnpm check:layout /restaurants …`: with `pnpm dev` running, checks every role at phone width for anything overflowing, and saves screenshots in `layout-check/`.

## CI

- PRs: lint, type check, unit tests, build ([`site-check.yml`](../.github/workflows/site-check.yml)).
- `main`: build, migrate remote D1, deploy with the Worker secrets ([`site-deploy.yml`](../.github/workflows/site-deploy.yml)).

`worker-configuration.d.ts` (types of the Worker bindings) is generated, not committed: `pnpm check`, `pnpm build` or `pnpm gen` refresh it.
