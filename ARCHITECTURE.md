# Architecture

How requests reach the site, what protects them, and how the repository deploys it.

```mermaid
%%{init: {'theme': 'default'}}%%
flowchart TD
subgraph root[" "]

node_visitor(("Visitor"))
node_member(("Member"))
node_admin(("Admin<br/>a member with more rights"))

subgraph group_edge["Cloudflare edge"]
  node_access{"Access<br/>one-time code login<br/>/visits /me /admin /restaurants/*"}
  node_ratelimit["WAF rate limit<br/>POST /restaurants/suggest"]
end

subgraph group_worker["Worker: SvelteKit app (site/)"]
  node_hook["Login check<br/>[hooks.server.ts]"]

  subgraph group_public["Public pages"]
    node_home["Home<br/>[routes/+page.svelte]"]
    node_rankings["Rankings<br/>[routes/rankings]"]
    node_restaurant_list["Restaurant list<br/>[routes/restaurants]"]
    node_contact["Contact<br/>[routes/contact]"]
    node_suggest["Suggest a restaurant<br/>[routes/restaurants/suggest]"]
  end

  subgraph group_members["Member pages"]
    node_profile["Profile and nickname<br/>[routes/me]"]
    node_restaurant_detail["Restaurant detail, new, edit<br/>[routes/restaurants/id]"]
    node_visit_list["Visit list<br/>[routes/visits]"]
    node_visit_form["New or edit visit<br/>[routes/visits/new]"]
    node_visit_detail["Visit: draft, open, closed<br/>[routes/visits/id]"]
    node_rating["My rating<br/>[routes/visits/id/rating]"]
  end

  subgraph group_admin["Administration"]
    node_admin_page["Members, ratings, suggestions<br/>[routes/admin]"]
    node_admin_suggestion["Review a suggestion<br/>[routes/admin/suggestions/id]"]
  end

  subgraph group_server["Server code (lib/server)"]
    node_member_lib["Members and roles<br/>[member.ts]"]
    node_rules["Who may do what<br/>[rules.ts]"]
    node_validation["Form checks, Zod<br/>[validation.ts]"]
    node_turnstile["Bot check<br/>[turnstile.ts]"]
    node_suggestions["Duplicates, cap, retention<br/>[suggestions.ts]"]
    node_orm["Drizzle ORM<br/>[db/schema.ts]"]
  end
end

node_turnstile_api["Turnstile<br/>verification API"]
node_d1[("D1 database (EU)")]

subgraph group_ops["Repository tooling"]
  node_migrations["SQL migrations<br/>[site/drizzle]"]
  node_infra["OpenTofu<br/>[infra/]"]
  node_ci["GitHub Actions<br/>[.github/workflows]"]
  node_r2[("R2<br/>OpenTofu state")]
end

node_visitor -->|"browses"| node_home & node_rankings & node_restaurant_list & node_contact
node_visitor -->|"posts"| node_ratelimit -->|"passes"| node_suggest
node_member & node_admin -->|"logs in"| node_access -->|"signed token"| node_hook
node_hook --> node_profile & node_restaurant_detail & node_visit_list
node_hook -->|"admins only"| node_admin_page
node_visit_list --> node_visit_form & node_visit_detail
node_visit_detail -->|"when open"| node_rating
node_admin_page --> node_admin_suggestion
node_admin_suggestion -->|"create the restaurant"| node_restaurant_detail

node_hook -.-> node_member_lib
node_visit_detail & node_rating -.-> node_rules
node_suggest & node_visit_form & node_rating & node_profile & node_restaurant_detail -.-> node_validation
node_suggest -.-> node_turnstile -->|"checks token"| node_turnstile_api
node_suggest & node_admin_suggestion -.-> node_suggestions
node_member_lib & node_rules & node_suggestions & node_restaurant_list & node_visit_list & node_admin_page --> node_orm
node_orm --> node_d1

node_ci -->|"apply migrations"| node_d1
node_migrations -.-> node_ci
node_ci -->|"build and deploy"| group_worker
node_infra -.-> node_ci
node_ci -->|"tofu apply"| group_edge
node_infra -.->|"state"| node_r2

end
style root fill:#ffffff,stroke:#ffffff

click node_hook "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/hooks.server.ts"
click node_home "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/routes/%2Bpage.svelte"
click node_rankings "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/rankings"
click node_restaurant_list "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/restaurants"
click node_contact "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/contact"
click node_suggest "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/restaurants/suggest"
click node_profile "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/me"
click node_restaurant_detail "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/restaurants/%5Bid%5D"
click node_visit_list "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/visits"
click node_visit_form "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/visits/new"
click node_visit_detail "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/visits/%5Bid%5D"
click node_rating "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/visits/%5Bid%5D/rating"
click node_admin_page "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/admin"
click node_admin_suggestion "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/admin/suggestions/%5Bid%5D"
click node_member_lib "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/member.ts"
click node_rules "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/rules.ts"
click node_validation "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/validation.ts"
click node_turnstile "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/turnstile.ts"
click node_suggestions "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/suggestions.ts"
click node_orm "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/db/schema.ts"
click node_migrations "https://github.com/johaab/gout-et-meuniere/tree/main/site/drizzle"
click node_infra "https://github.com/johaab/gout-et-meuniere/tree/main/infra"
click node_ci "https://github.com/johaab/gout-et-meuniere/tree/main/.github/workflows"

classDef person fill:#fffdf8,stroke:#1d6b73,stroke-width:2px,color:#1d6b73
classDef edge fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef public fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef members fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef admin fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef server fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef ops fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
class node_visitor,node_member,node_admin person
class node_access,node_ratelimit,node_turnstile_api edge
class node_home,node_rankings,node_restaurant_list,node_contact,node_suggest public
class node_profile,node_restaurant_detail,node_visit_list,node_visit_form,node_visit_detail,node_rating members
class node_admin_page,node_admin_suggestion admin
class node_hook,node_member_lib,node_rules,node_validation,node_turnstile,node_suggestions,node_orm server
class node_migrations,node_infra,node_ci,node_r2,node_d1 ops
```
