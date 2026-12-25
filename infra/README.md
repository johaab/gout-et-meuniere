# infra/

Cloudflare infrastructure for `goutetmeuniere.ch`, managed with **OpenTofu** and the official `cloudflare/cloudflare` provider (v5). Plans and applies run in **GitHub Actions**: the `infra` job of [`ci.yml`](../.github/workflows/ci.yml) (PRs touching `infra/`, plus a weekly drift check) and of [`cd.yml`](../.github/workflows/cd.yml) (push to `main`).

| File | What |
|---|---|
| `versions.tf` | OpenTofu + provider versions, R2 state backend |
| `zone.tf` | Zone lookup, zone settings (TLS/HTTPS), DNSSEC |
| `dns-mail.tf` | Infomaniak kSuite mail records (MX, SPF, DKIM, DMARC, SRV…) |
| `d1.tf` | D1 database (EU jurisdiction) |
| `access.tf` | Cloudflare Access: one-time-code login for members on `/visits`, `/me`, `/admin` and the pages under `/restaurants` (the list itself is public) |
| `suggestions.tf` | Public restaurant suggestions: Turnstile bot check, edge rate limit, public path under `/restaurants/*` |
| `dns-caa.tf` | CAA records: only Cloudflare's certificate authorities may issue certificates for the domain |
| `dns-verification.tf` | Site ownership proof for Google Search Console |
| `crawlers.tf` | Bot settings: AI training crawlers disallowed in the managed robots.txt, not hard blocked (the block also caught Googlebot) |
| `outputs.tf` | Zone ID, nameservers, DNSSEC DS values, D1 ID, Access audience |

Not managed here: nameservers and DNSSEC DS record at the registrar (Infomaniak), and Worker deploys (Wrangler, see `site/`).

## CI and CD

```mermaid
flowchart LR
    pr[PR touching infra/] --> plan[CI / infra: fmt · validate · plan<br/>repo secrets, read-only]
    plan --> comment[Plan posted as PR comment]
    plan --> gate[CI / gate, required on main]
    merge[Merge to main] --> apply[CD / infra: tofu apply, automatic<br/>env: infra, write tokens]
    apply --> deploy[CD / site, if site/ changed]
    cron[Sundays 06:00 UTC] --> drift[CI / infra: plan -detailed-exitcode]
    drift -->|changes| fail[Run fails: drift]
```

- **The PR is the review**: merging to `main` applies automatically, no extra approval.
- **« CI / gate » is required**: it runs on every PR and fails when the plan failed, so a red infra PR can't be merged.
- Fork PRs get no secrets: their plan is skipped and the gate fails. Re-create the PR from a branch of the repository.
- One run at a time (`concurrency: infra`, shared by plan and apply), since the R2 backend has no state locking.

## One-time bootstrap (manual, chicken-and-egg)

### 1. R2 bucket for state
Cloudflare dashboard → R2 → create bucket `gout-et-meuniere-tfstate`. Free tier: 10 GB. Enabling R2 may ask for a payment method even on the free tier.

### 2. Cloudflare tokens
Dashboard → My Profile → API Tokens (custom tokens, scoped to zone `goutetmeuniere.ch`), and R2 → Manage API tokens (scoped to the state bucket):

| Token | Cloudflare permissions | R2 permissions |
|---|---|---|
| **plan** (read-only) | `Zone: Read`, `DNS: Read`, `Zone Settings: Read`, `Zone WAF: Read`, `Bot Management: Read`; account: `D1: Read`, `Turnstile: Read`, `Access: Apps and Policies: Read`, `Access: Organizations, Identity Providers, and Groups: Read` | *Object Read* |
| **apply** (write) | `Zone: Read`, `Zone: Edit` (DNSSEC), `DNS: Edit`, `Zone Settings: Edit`, `Zone WAF: Edit` (rate limit), `Bot Management: Edit`; account: `D1: Edit`, `Turnstile: Edit`, `Access: Apps and Policies: Edit`, `Access: Organizations, Identity Providers, and Groups: Edit` | *Object Read & Write* |

Add scopes as we add resources.

### 3. GitHub secrets, variables and environment
Read-only tokens are **repo secrets**; write tokens live in the **`infra` environment** (deployment branch: `main` only, no reviewer: the PR is the review), so no other branch can use them. Other environments are for the website's deployments.

| Where | Secrets |
|---|---|
| Repo | `CLOUDFLARE_API_TOKEN_RO`, `R2_ACCESS_KEY_ID_RO`, `R2_SECRET_ACCESS_KEY_RO`, `MEMBER_EMAILS` and `ADMIN_EMAILS` (comma-separated, e.g. `a@x.ch, b@y.ch`: personal data, the variable is `sensitive` so plans never print it) |
| Environment `infra` | `CLOUDFLARE_API_TOKEN`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` |

Repo variable (not secret): `CLOUDFLARE_ACCOUNT_ID`.

```sh
gh variable set CLOUDFLARE_ACCOUNT_ID --body "<account id>"
gh secret set CLOUDFLARE_API_TOKEN_RO          # prompts for the value
gh secret set R2_ACCESS_KEY_ID_RO
gh secret set R2_SECRET_ACCESS_KEY_RO
gh secret set MEMBER_EMAILS
gh secret set ADMIN_EMAILS
gh secret set CLOUDFLARE_API_TOKEN --env infra
gh secret set R2_ACCESS_KEY_ID --env infra
gh secret set R2_SECRET_ACCESS_KEY --env infra
```

### 4. Clear the hand-made mail records
Right before the first merge to `main`, delete the 12 mail records in the Cloudflare dashboard (DNS → Records), so the apply can recreate them. Mail is down for a few minutes: incoming mail is retried, but don't send any meanwhile.

The first plan should show **17 to add (12 records, 4 zone settings, DNSSEC), 0 to destroy**.

### 5. Protect `main`
Since merging = applying, `main` must only change through reviewed PRs. Repo → Settings → Rules → **Rulesets** → new branch ruleset on `main`:
- Require a pull request before merging
- Require status checks to pass: `gate` (« CI / gate »)
- Block force pushes and deletions

### 6. Zero Trust (for Access)
Dashboard → Zero Trust → pick a team name (`<team>.cloudflareaccess.com`) and the **Free** plan (up to 50 users; may ask for a card). If Settings → Authentication → Login methods already lists a **One-time PIN**, delete it so OpenTofu can create its own.

## Adding or removing a member

Update the `MEMBER_EMAILS` (or `ADMIN_EMAILS`) secret, then run **CD** by hand (`gh workflow run cd.yml`, or Actions → CD → Run workflow): it applies the login rule, then redeploys the site with the new lists. Until then, a new member gets no login code.

## DNSSEC

After the first apply, take the `dnssec_ds` output from the logs and enter it in Infomaniak (Domain → Dashboard → DNSSEC): Key Tag → *Key*, Algorithm → *Algorithm*, Digest Type → *Hash Type*, Digest → *Hash*.

## Notes

- **Secrets** never go in `.tf` files: tokens via env vars / GitHub secrets only.
- **Public repo**: plan output is visible in PR comments and logs. Never output secrets; mark sensitive outputs `sensitive = true`.
- `.terraform.lock.hcl` is committed (pins provider checksums).
