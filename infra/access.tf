# Login for critics: Cloudflare Access with one-time codes by email.

resource "cloudflare_zero_trust_access_identity_provider" "otp" {
  account_id = var.account_id
  name       = "One-time PIN"
  type       = "onetimepin"
  config     = {}
}

resource "cloudflare_zero_trust_access_policy" "critics" {
  account_id       = var.account_id
  name             = "Critics"
  decision         = "allow"
  session_duration = "720h"
  include          = [for email in var.critic_emails : { email = { email = email } }]
}

resource "cloudflare_zero_trust_access_application" "site" {
  account_id                = var.account_id
  name                      = "Goût&Meunière critics"
  type                      = "self_hosted"
  session_duration          = "720h"
  app_launcher_visible      = false
  allowed_idps              = [cloudflare_zero_trust_access_identity_provider.otp.id]
  auto_redirect_to_identity = true

  # A path also covers everything below it.
  destinations = [
    { type = "public", uri = "${var.zone_name}/visits" },
    { type = "public", uri = "${var.zone_name}/me" },
  ]

  policies = [{ id = cloudflare_zero_trust_access_policy.critics.id, precedence = 1 }]
}
