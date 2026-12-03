# Public restaurant suggestions (/restaurants/suggest): bot check, rate limit, and a
# public path inside the login-protected /restaurants/*.

# Bot check on the form. The secret key goes to the TURNSTILE_SECRET GitHub secret (once,
# by hand from the dashboard), the site key is public.
resource "cloudflare_turnstile_widget" "suggest" {
  account_id = var.account_id
  name       = "Goût&Meunière suggestions"
  domains    = [var.zone_name]
  mode       = "managed"
}

# Floods are stopped at the edge (free plan: 10 s window, 10 s block).
resource "cloudflare_ruleset" "rate_limits" {
  zone_id = local.zone_id
  name    = "Rate limits"
  kind    = "zone"
  phase   = "http_ratelimit"
  rules = [{
    ref         = "suggest_flood"
    description = "Restaurant suggestions: at most 5 posts per 10 s per visitor"
    expression  = "(http.request.uri.path eq \"/restaurants/suggest\" and http.request.method eq \"POST\")"
    action      = "block"
    ratelimit = {
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = 10
      requests_per_period = 5
      mitigation_timeout  = 10
    }
  }]
}

# Access applies the most specific path: this public app wins over /restaurants/*.
resource "cloudflare_zero_trust_access_policy" "everyone" {
  account_id = var.account_id
  name       = "Everyone"
  decision   = "bypass"
  include    = [{ everyone = {} }]
}

resource "cloudflare_zero_trust_access_application" "suggest" {
  account_id           = var.account_id
  name                 = "Goût&Meunière suggestions (public)"
  type                 = "self_hosted"
  app_launcher_visible = false
  destinations         = [{ type = "public", uri = "${var.zone_name}/restaurants/suggest" }]
  policies             = [{ id = cloudflare_zero_trust_access_policy.everyone.id, precedence = 1 }]
}
