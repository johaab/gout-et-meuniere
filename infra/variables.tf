variable "zone_name" {
  description = "Domain managed in Cloudflare."
  type        = string
  default     = "goutetmeuniere.ch"
}

variable "account_id" {
  description = "Cloudflare account ID (TF_VAR_account_id)."
  type        = string
}

variable "critic_emails" {
  description = "Emails allowed to log in (TF_VAR_critic_emails, JSON list). Personal data: never in git."
  type        = list(string)
  sensitive   = true
}
