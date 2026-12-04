# Site ownership proofs for search engine consoles (public values).
resource "cloudflare_dns_record" "google_site_verification" {
  zone_id = local.zone_id
  type    = "TXT"
  name    = var.zone_name
  content = "\"google-site-verification=jKrged6Hs-1UuJxkSyrpGv9HqHNXRMX0l6s9JskPOEc\""
  ttl     = 3600
  proxied = false
  comment = "Google Search Console"
}
