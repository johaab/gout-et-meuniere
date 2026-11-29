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
