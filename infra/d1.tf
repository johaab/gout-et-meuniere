resource "cloudflare_d1_database" "main" {
  account_id   = var.account_id
  name         = "gout-et-meuniere"
  jurisdiction = "eu" # data stays in the EU; can't be changed later

  read_replication = {
    mode = "disabled"
  }
}
