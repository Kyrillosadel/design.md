# Agency audit

23 December 2026. Findings that name business numbers are kept in the private command center, because this repository is public.

## Repository

| Area | Found | Decision |
| --- | --- | --- |
| Base | A public fork of `google-labs-code/design.md`: a TypeScript monorepo (Bun, Turbo) that lints and exports DESIGN.md files | Leave it untouched |
| GO Matrix | `go-matrix/`: DESIGN.md, a static website, and Python scripts that build pages and CSS | Keep and extend |
| Agents, database, APIs, server | None | Built in `go-matrix/agency/` |
| Workflows | One GitHub workflow that tests the monorepo's packages | Not changed |
| Open work | The website lives in two stacked pull requests that are not merged yet | The agency's pull request sits on top of them |

## What already worked

- The website is live and leads with custom systems. FreighMatrix has a public demo.
- Company pages exist on Facebook, Instagram and LinkedIn, with a free scheduling tool that also returns results.
- Brand rules, a character and tools that render pictures and videos at no cost.

## What stopped revenue

1. **No way to book.** The live website offered an email link only: no form, no booking, no next step.
2. **No measurement.** No website analytics, so nobody could tell which post brought a visitor.
3. **No offer.** Posts entertained or described, but did not give a buyer one useful, free first step.
4. **No memory.** Decisions, leads and results lived in separate conversations.
5. **No proof.** There are no confirmed clients or results, so nothing may suggest there are.

## Risks

| Risk | Response |
| --- | --- |
| Business data in a public repository | Data stays in a private artifact. The command line refuses a folder inside the repository |
| A post changed after approval | An approval is bound to the exact text, pictures and date |
| Unproven claims | A quality check blocks client claims, promises and the unconfirmed e-invoice claim |
| Blocked mail after bulk sending | Outreach is off. When it returns, each message needs its own approval |
| A deploy that breaks the site | Backup first, deploy only on approval |
| Free plan limits | Recorded per connection and shown in the command center |
