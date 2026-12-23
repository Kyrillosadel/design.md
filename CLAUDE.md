# Instructions for Claude

## Building websites

When you build or change a website for GO Matrix (or any site with a DESIGN.md):

1. Read the site's `DESIGN.md` first (GO Matrix: `go-matrix/DESIGN.md`). Its YAML tokens are the normative values, and its prose explains how to apply them. The full format is in `docs/spec.md`.
2. Use only the tokens and rules from DESIGN.md for colour, type, spacing, radius, motion and components. If something new is needed, add it to DESIGN.md first, then use it.
3. Lint after every DESIGN.md change and keep it at 0 errors and 0 warnings: `npx @google/design.md lint go-matrix/DESIGN.md`
4. Regenerate the CSS variables the site reads: `python3 go-matrix/tokens_to_css.py` (writes `go-matrix/site/tokens.css`). Never edit `tokens.css` by hand.
5. Check the site in light and dark themes at phone (390px) and desktop widths before you ship.
6. Back up the live site before you change it.

GO Matrix site: `go-matrix/site/` is served at https://www.gomatrixco.com from the Cloudflare Pages project `gomatrix`. To deploy: `npx wrangler pages deploy go-matrix/site --project-name gomatrix --branch main`.

## Marketing agency

`go-matrix/agency/` holds the marketing agency (`go-matrix/agency/README.md` explains how to run it). Before marketing work, take the matching role from `seed/agents.json` and save through `agency.mjs`, so permissions, approvals, limits and the log apply. Nothing is published or sent without the owner's approval of that exact version. This repository is public: never commit leads, results, prices or drafts. After changing `core.js` or a role, run `node --test` in `go-matrix/agency`.
