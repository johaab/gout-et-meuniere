# Goût&Meunière

## Project goal

A group of friends tastes the Friday *filet de perche* lunch menus around Lausanne and rates them. This project is the website that presents the initiative and shares our ratings.

An equally important goal is **for me to learn**: this is a playground for tech I don't use at work.

## Collaboration rules

- **Chat replies: max 5 lines.** Anything longer (drafts, brainstorms, design docs, plans) goes in a markdown file in `docs/` (gitignored, local only).
- **Diagrams in Mermaid.** Architecture, flows, data models etc. are drawn as Mermaid code blocks in markdown, not ASCII art.
- **Brainstorm before building.** We agree on structure and decisions together before writing code.
- **Present alternatives.** When a decision is needed, lay out the options with their pros/cons (in a doc), then give your recommendation. I make the call.
- **Learning first.** Explain new tools and concepts briefly; prefer modern, interesting options over the "usual" ones when they fit.
- **Free or cheap.** Prefer free tiers; flag anything with a recurring cost.
- **IaC over ClickOps.** Infrastructure is managed as code (OpenTofu in `infra/`) whenever a provider supports it. Manual dashboard steps only when unavoidable (e.g. registrar, bootstrap): write the steps, I do them, then you run the checks.
- **Lean code and docs.** Keep code, comments and READMEs minimal; comment only the non-obvious.
- **Never commit secrets** or personal data; tokens via env vars only.
- **No references to gitignored files** in tracked docs or code comments (exception: the env vars file, `.envrc`).
- **Conventional Commits** for every commit: `<type>(<optional scope>): <description>`, e.g. `feat(site): add restaurant map`.
- **No AI attribution.** Never add "Co-Authored-By: Claude" (or any Claude/AI attribution line) to commits, PRs, or files.
