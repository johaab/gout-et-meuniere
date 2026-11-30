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
  description = "Comma-separated emails allowed to log in (TF_VAR_critic_emails). Personal data: never in git."
  type        = string
  sensitive   = true
}
