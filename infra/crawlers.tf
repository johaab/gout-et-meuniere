# Search engines in, AI training crawlers out. The dashboard's « Block AI bots » (a managed
# rule) also blocks Googlebot, which Google uses for search and its AI answers alike. Crawlers
# Cloudflare has verified as search engines skip the managed rules, everything else keeps them.
resource "cloudflare_ruleset" "custom_rules" {
  zone_id = local.zone_id
  name    = "Custom rules"
  kind    = "zone"
  phase   = "http_request_firewall_custom"
  rules = [{
    ref         = "search_engines_in"
    description = "Verified search engine crawlers skip the AI bot block"
    expression  = "(cf.verified_bot_category eq \"Search Engine Crawler\")"
    action      = "skip"
    action_parameters = {
      phases = ["http_request_firewall_managed"]
    }
    logging = { enabled = true }
  }]
}
