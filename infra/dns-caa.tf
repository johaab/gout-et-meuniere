# CAA: only the certificate authorities behind Cloudflare's Universal SSL may issue certificates
# for the domain (Sectigo for its backup certificates). Once a zone has CAA records, Cloudflare
# also adds its own CAs automatically, unseen in the dashboard, so a change on their side cannot
# break renewals. Refused requests are reported to the contact address.
locals {
  caa_authorities = {
    letsencrypt = "letsencrypt.org"
    google      = "pki.goog; cansignhttpexchanges=yes"
    sslcom      = "ssl.com"
    sectigo     = "sectigo.com"
  }
  caa_records = merge(
    { for k, ca in local.caa_authorities : "${k}_issue" => { tag = "issue", value = ca } },
    { for k, ca in local.caa_authorities : "${k}_issuewild" => { tag = "issuewild", value = ca } },
    { iodef = { tag = "iodef", value = "mailto:contact@${var.zone_name}" } },
  )
}

resource "cloudflare_dns_record" "caa" {
  for_each = local.caa_records

  zone_id = local.zone_id
  type    = "CAA"
  name    = var.zone_name
  ttl     = 3600
  data = {
    flags = 0
    tag   = each.value.tag
    value = each.value.value
  }
}
