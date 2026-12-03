output "zone_id" {
  value = local.zone_id
}

output "name_servers" {
  value = data.cloudflare_zone.main.name_servers
}

# DS record to enter at Infomaniak.
output "dnssec_ds" {
  value = {
    key_tag     = cloudflare_zone_dnssec.main.key_tag
    algorithm   = cloudflare_zone_dnssec.main.algorithm
    digest_type = cloudflare_zone_dnssec.main.digest_type
    digest      = cloudflare_zone_dnssec.main.digest
  }
}

# For site/wrangler.jsonc (not secret).
output "d1_database_id" {
  value = cloudflare_d1_database.main.uuid
}

# Audience the Worker checks in the Access JWT.
output "access_aud" {
  value = cloudflare_zero_trust_access_application.site.aud
}

# Public site key of the suggestion form's bot check (site/wrangler.jsonc).
output "turnstile_sitekey" {
  value = cloudflare_turnstile_widget.suggest.sitekey
}
