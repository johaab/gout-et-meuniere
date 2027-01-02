# Architecture

## The pieces

What the site is made of and how the parts connect. Everything in the Cloudflare box runs on Cloudflare's network.

```mermaid
%%{init: {'theme': 'default'}}%%
flowchart LR
subgraph root[" "]

subgraph group_cloudflare["Cloudflare"]
  subgraph group_edge["Protections"]
    node_access{"Access<br/>one-time code login"}
    node_ratelimit["WAF rate limit"]
  end
  node_cron(("Cron trigger<br/>daily"))

  subgraph group_worker["Worker (site/)"]
    node_entry["Worker entry<br/>[worker.js]"]
    node_hook["Login check<br/>[hooks.server.ts]"]
    node_pages["Pages: public, member, admin<br/>[routes/]"]
    node_daily_route["Daily tasks, cron only<br/>[routes/daily]"]

    subgraph group_server["Server code (lib/server)"]
      node_member_lib["Members and roles<br/>[member.ts]"]
      node_rules["Who may do what<br/>[rules.ts]"]
      node_validation["Form checks, Zod<br/>[validation.ts]"]
      node_turnstile["Bot check<br/>[turnstile.ts]"]
      node_suggestions["Duplicates, cap, retention<br/>[suggestions.ts]"]
      node_reminders["Awaited avis, emails<br/>[reminders.ts]"]
      node_geocode["Restaurant coordinates<br/>[geocode.ts]"]
      node_orm["Drizzle ORM<br/>[db/schema.ts]"]
    end
  end

  node_d1[("D1 database (EU)")]
  node_r2[("R2<br/>OpenTofu state")]
  node_turnstile_api["Turnstile<br/>verification API"]
end

node_smtp["SMTP server<br/>no-reply@ mailbox"]
node_nominatim["Nominatim<br/>OpenStreetMap geocoder"]
node_tiles["OpenFreeMap<br/>map tiles"]

subgraph group_ops["GitHub"]
  node_migrations["SQL migrations<br/>[site/drizzle]"]
  node_infra["OpenTofu<br/>[infra/]"]
  node_ci["GitHub Actions<br/>[.github/workflows]"]
end

group_edge --> node_entry
node_cron --> node_entry
node_entry --> node_hook --> node_pages & node_daily_route
node_pages -.-> group_server
node_daily_route -.-> node_reminders & node_geocode
node_member_lib & node_rules & node_suggestions & node_reminders & node_geocode --> node_orm --> node_d1
node_turnstile --> node_turnstile_api
node_reminders --> node_smtp
node_geocode --> node_nominatim
node_pages -.->|"map, from the browser"| node_tiles

node_migrations & node_infra -.-> node_ci
node_ci -->|"deploy"| group_worker
node_ci -->|"apply migrations"| node_d1
node_ci -->|"tofu apply"| group_edge
node_infra -.->|"state"| node_r2

end
style root fill:#ffffff,stroke:#ffffff

click node_entry "https://github.com/johaab/gout-et-meuniere/blob/main/site/worker.js"
click node_hook "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/hooks.server.ts"
click node_pages "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes"
click node_daily_route "https://github.com/johaab/gout-et-meuniere/tree/main/site/src/routes/daily"
click node_member_lib "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/member.ts"
click node_rules "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/rules.ts"
click node_validation "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/validation.ts"
click node_turnstile "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/turnstile.ts"
click node_suggestions "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/suggestions.ts"
click node_reminders "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/reminders.ts"
click node_geocode "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/geocode.ts"
click node_orm "https://github.com/johaab/gout-et-meuniere/blob/main/site/src/lib/server/db/schema.ts"
click node_migrations "https://github.com/johaab/gout-et-meuniere/tree/main/site/drizzle"
click node_infra "https://github.com/johaab/gout-et-meuniere/tree/main/infra"
click node_ci "https://github.com/johaab/gout-et-meuniere/tree/main/.github/workflows"

classDef edge fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef server fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef ops fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
class node_access,node_ratelimit,node_turnstile_api,node_cron,node_smtp,node_nominatim,node_tiles edge
class node_entry,node_hook,node_pages,node_daily_route,node_member_lib,node_rules,node_validation,node_turnstile,node_suggestions,node_reminders,node_geocode,node_orm server
class node_migrations,node_infra,node_ci,node_r2,node_d1 ops
```

## Who reaches what

Which pages each kind of person reaches, and through which protection.

```mermaid
%%{init: {'theme': 'default'}}%%
flowchart LR
subgraph root[" "]

node_visitor(("Visitor"))
node_guest(("Guest<br/>personal link"))
node_member(("Member"))
node_admin(("Admin<br/>a member with more rights"))

node_ratelimit["WAF rate limit"]
node_access{"Access<br/>one-time code login<br/>/visits /me /admin /restaurants/*"}

node_public["Public pages<br/>home, Perchomètre, restaurant list and map, contact"]
node_suggest["Suggest a restaurant"]
node_invite["Guest avis<br/>[routes/invite/token]"]
node_member_pages["Member pages<br/>profile, visits, avis, restaurant pages"]
node_admin_pages["Administration<br/>members, avis, suggestions"]
node_cron(("Cron trigger<br/>9:00 Lausanne"))

node_visitor -->|"browses"| node_public
node_visitor -->|"posts"| node_ratelimit --> node_suggest
node_guest -->|"token"| node_invite
node_member & node_admin -->|"logs in"| node_access --> node_member_pages
node_access -->|"admins only"| node_admin_pages
node_cron -->|"reminder email when an avis is awaited"| node_member

end
style root fill:#ffffff,stroke:#ffffff

classDef person fill:#fffdf8,stroke:#1d6b73,stroke-width:2px,color:#1d6b73
classDef edge fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef public fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef members fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef admin fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
class node_visitor,node_guest,node_member,node_admin person
class node_ratelimit,node_access,node_cron edge
class node_public,node_suggest,node_invite public
class node_member_pages members
class node_admin_pages admin
```
