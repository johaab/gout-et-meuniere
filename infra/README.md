# infra/

Cloudflare infrastructure for `goutetmeuniere.ch`, managed with **OpenTofu** and the official `cloudflare/cloudflare` provider (v5). Plans and applies run in **GitHub Actions**: [`infra-plan.yml`](../.github/workflows/infra-plan.yml) (called by [`ci.yml`](../.github/workflows/ci.yml) on PRs, plus weekly drift check) and [`infra-apply.yml`](../.github/workflows/infra-apply.yml) (push to `main`).

| File | What |
|---|---|
| `versions.tf` | OpenTofu + provider versions, R2 state backend |
| `zone.tf` | Zone lookup, zone settings (TLS/HTTPS), DNSSEC |
| `dns-mail.tf` | Infomaniak kSuite mail records (MX, SPF, DKIM, DMARC, SRV…) |
| `outputs.tf` | Zone ID, nameservers, DNSSEC DS values for Infomaniak |

Not managed here: nameservers and DNSSEC DS record at the registrar (Infomaniak), and Worker code deploys (Wrangler, later).

## CI workflow

```mermaid
flowchart LR
    pr[Any PR] --> changes{infra/ changed?}
    changes -->|yes| plan[fmt · validate · plan<br/>repo secrets, read-only]
    plan --> comment[Plan posted as PR comment]
    changes --> gate[ci: required check<br/>fails if any job failed]
    plan --> gate
    merge[Merge to main] --> apply[tofu apply, automatic<br/>env: infra, write tokens]
    cron[Mondays 06:00 UTC] --> drift[plan -detailed-exitcode]
    drift -->|changes| fail[Run fails: drift]
```

- **The PR is the review**: merging to `main` applies automatically, no extra approval.
- `ci` is the only required check: skipped jobs count as passed, so non-infra PRs aren't blocked. New PR checks join it as `needs`.
- Fork PRs are skipped (no secrets).
- One run at a time (`concurrency: infra`), since the R2 backend has no state locking.

## One-time bootstrap (manual, chicken-and-egg)

### 1. R2 bucket for state
Cloudflare dashboard → R2 → create bucket `gout-et-meuniere-tfstate`. Free tier: 10 GB. Enabling R2 may ask for a payment method even on the free tier.

### 2. Cloudflare tokens
Dashboard → My Profile → API Tokens (custom tokens, scoped to zone `goutetmeuniere.ch`), and R2 → Manage API tokens (scoped to the state bucket):

| Token | Cloudflare permissions | R2 permissions |
|---|---|---|
| **plan** (read-only) | `Zone: Read`, `DNS: Read`, `Zone Settings: Read` | *Object Read* |
| **apply** (write) | `Zone: Read`, `Zone: Edit` (DNSSEC), `DNS: Edit`, `Zone Settings: Edit` | *Object Read & Write* |

Add scopes later (Workers, D1, Access) as we add resources.

### 3. GitHub secrets, variables and environment
Read-only tokens are **repo secrets**; write tokens live in the **`infra` environment** (deployment branch: `main` only, no reviewer: the PR is the review), so no other branch can use them. Other environments are for the website's deployments.

| Where | Secrets |
|---|---|
| Repo | `CLOUDFLARE_API_TOKEN_RO`, `R2_ACCESS_KEY_ID_RO`, `R2_SECRET_ACCESS_KEY_RO` |
| Environment `infra` | `CLOUDFLARE_API_TOKEN`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` |

Repo variable (not secret): `CLOUDFLARE_ACCOUNT_ID`.

```sh
gh variable set CLOUDFLARE_ACCOUNT_ID --body "<account id>"
gh secret set CLOUDFLARE_API_TOKEN_RO          # prompts for the value
gh secret set R2_ACCESS_KEY_ID_RO
gh secret set R2_SECRET_ACCESS_KEY_RO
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
- Require status checks to pass: `ci`
- Block force pushes and deletions

## DNSSEC

After the first apply, take the `dnssec_ds` output from the logs and enter it in Infomaniak (Domain → Dashboard → DNSSEC): Key Tag → *Key*, Algorithm → *Algorithm*, Digest Type → *Hash Type*, Digest → *Hash*.

## Notes

- **Secrets** never go in `.tf` files: tokens via env vars / GitHub secrets only.
- **Public repo**: plan output is visible in PR comments and logs. Never output secrets; mark sensitive outputs `sensitive = true`.
- `.terraform.lock.hcl` is committed (pins provider checksums).
