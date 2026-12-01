# site/

The website: **SvelteKit** on a Cloudflare Worker, data in **D1** via **Drizzle**. Pages in French, code in English.

## Local development

```sh
pnpm install
pnpm db:migrate:local   # local SQLite copy of D1 (in .wrangler/)
pnpm dev                # http://localhost:5173
```

## Checks

```sh
pnpm lint    # Prettier and ESLint
pnpm check   # types
pnpm test    # unit tests for the pure logic (dates, validation, permissions)
```

## Database changes

1. Edit `src/lib/server/db/schema.ts`
2. `pnpm db:generate --name <what-changed>`: writes SQL to `drizzle/`
3. `pnpm db:migrate:local`, then commit the SQL. CI applies it to D1 before deploying.

## CI

- PRs: lint (Prettier, ESLint), type check, unit tests (Vitest), build ([`site-check.yml`](../.github/workflows/site-check.yml)).
- `main`: build, migrate remote D1, deploy ([`site-deploy.yml`](../.github/workflows/site-deploy.yml)).

Admins: emails in the `ADMIN_EMAILS` GitHub secret (comma-separated), pushed to the Worker as a secret on each deploy. Locally, the dev user is admin.

After editing `wrangler.jsonc`, run `pnpm gen` to refresh `worker-configuration.d.ts`.
