# Login for members: Cloudflare Access with one-time codes by email.

# Created by the Zero Trust sign-up, adopted here.
import {
  to = cloudflare_zero_trust_organization.main
  id = var.account_id
}

resource "cloudflare_zero_trust_organization" "main" {
  account_id  = var.account_id
  name        = "Goût&Meunière"
  auth_domain = "goutetmeuniere.cloudflareaccess.com"
}

resource "cloudflare_zero_trust_access_identity_provider" "otp" {
  account_id = var.account_id
  name       = "One-time PIN"
  type       = "onetimepin"
  config     = {}
}

# Renamed from "critics": rename in state, don't recreate the policy.
moved {
  from = cloudflare_zero_trust_access_policy.critics
  to   = cloudflare_zero_trust_access_policy.members
}

resource "cloudflare_zero_trust_access_policy" "members" {
  account_id       = var.account_id
  name             = "Members"
  decision         = "allow"
  session_duration = "720h"
  # Members and admins, the same rule as the site's own check (site/src/lib/server/member.ts).
  # Any email-looking text counts, so a plain list, JSON or stray quotes all work.
  include = [
    for email in toset(regexall("[^\\s\"',\\[\\]]+@[^\\s\"',\\[\\]]+", lower("${var.member_emails} ${var.admin_emails}"))) :
    { email = { email = email } }
  ]
}

resource "cloudflare_zero_trust_access_application" "site" {
  account_id                = var.account_id
  name                      = "Goût&Meunière members"
  type                      = "self_hosted"
  session_duration          = "720h"
  app_launcher_visible      = false
  allowed_idps              = [cloudflare_zero_trust_access_identity_provider.otp.id]
  auto_redirect_to_identity = true

  # A path also covers everything below it.
  destinations = [
    { type = "public", uri = "${var.zone_name}/visits" },
    { type = "public", uri = "${var.zone_name}/me" },
    { type = "public", uri = "${var.zone_name}/admin" },
    { type = "public", uri = "${var.zone_name}/restaurants/new" },
    { type = "public", uri = "${var.zone_name}/restaurants/*/edit" },
  ]

  policies = [{ id = cloudflare_zero_trust_access_policy.members.id, precedence = 1 }]
}
