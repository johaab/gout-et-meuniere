# Infomaniak kSuite mail (never proxied).

locals {
  dkim_public_key = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAspq5gIxXy3ecO0nXr5llDwwxh89f5SSyfh7xAzPahdKX5yznGX3SriVIFfzPhXG8eU5j2mNDsXsO6Y2r0RimMnTdY2dq6Ovh8pbVPz8XvvhbbCaZp5oKXJerawu1zB7wlsInjk22f0KsBSGC/SkNXtDHIFX715ao6kGNdfLzfdh6jUrGMfyTCrV8WA7fHzH5rhMKymGJqv7sI5avxUtzgiIRX06C6j7SHvUZmKDbChLmDK7Ez9ODeSLbU2odKtZ5Rz9Z7SlW6/AQRXogn4hcFlU1xxXmTYkbJ/vvKAX2DriaDKCeD5TUJ4hfABjYF+eFlRf1SAfDOGrTMKS4yFiA7wIDAQAB"

  # TXT strings max 255 chars: Cloudflare stores the value split, so we split it the same way.
  dkim_content = join(" ", [for c in regexall(".{1,255}", "v=DKIM1; t=s; p=${local.dkim_public_key}") : "\"${c}\""])

  srv_services = {
    imap        = { service = "_imap._tcp", port = 143 }
    imaps       = { service = "_imaps._tcp", port = 993 }
    pop3        = { service = "_pop3._tcp", port = 110 }
    pop3s       = { service = "_pop3s._tcp", port = 995 }
    submission  = { service = "_submission._tcp", port = 587 }
    submissions = { service = "_submissions._tcp", port = 465 }
  }

  mail_records = merge(
    {
      mx           = { type = "MX", name = var.zone_name, content = "mta-gw.infomaniak.ch", priority = 5 }
      spf          = { type = "TXT", name = var.zone_name, content = "\"v=spf1 include:spf.infomaniak.ch -all\"" }
      dmarc        = { type = "TXT", name = "_dmarc.${var.zone_name}", content = "\"v=DMARC1; p=reject;\"" }
      dkim         = { type = "TXT", name = "20261129._domainkey.${var.zone_name}", content = local.dkim_content }
      autoconfig   = { type = "CNAME", name = "autoconfig.${var.zone_name}", content = "infomaniak.com" }
      autodiscover = { type = "CNAME", name = "autodiscover.${var.zone_name}", content = "infomaniak.com" }
    },
    {
      for key, srv in local.srv_services : "srv_${key}" => {
        type = "SRV"
        name = "${srv.service}.${var.zone_name}"
        data = { priority = 1, weight = 1, port = srv.port, target = "mail.infomaniak.com" }
      }
    },
  )
}

resource "cloudflare_dns_record" "mail" {
  for_each = local.mail_records

  zone_id  = local.zone_id
  type     = each.value.type
  name     = each.value.name
  content  = try(each.value.content, null)
  priority = try(each.value.priority, each.value.data.priority, null) # SRV: API mirrors data.priority
  data     = try(each.value.data, null)
  ttl      = 3600
  proxied  = false
  comment  = "Infomaniak kSuite mail"
}
