# Bot settings. AI training crawlers are asked to stay away in the managed robots.txt
# (« disallow ») but not hard blocked: the block (« Block AI training crawlers ») also catches
# Googlebot, which Google uses for search and its AI answers alike, and a skip rule cannot
# get it past. Polite crawlers follow robots.txt, Googlebot can index the site.
resource "cloudflare_bot_management" "main" {
  zone_id               = local.zone_id
  ai_training           = "disallow"
  is_robots_txt_managed = true
}
