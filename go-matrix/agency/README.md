# GO Matrix marketing agency

Sixteen agent roles, one shared rule book and a private command center. It costs nothing to run: the agents work inside Claude project threads, and the records live in a private Claude artifact.

| Part | What it is |
| --- | --- |
| `core.js` | All rules: permissions, approvals, pipelines, scoring, limits, results, learning. No dependencies |
| `agency.mjs` | Command line used by the agents. Checks every change and logs it |
| `app/index.html` | The command center. It imports the same `core.js` |
| `seed/` | Agent roles, workflows, products, connections and default limits |
| `build_seed.py` | Source of the agent roles, and of `docs/AGENT_ROLES.md` |
| `core.test.js` | Tests, numbered after the acceptance criteria |

This repository is public. **Leads, results, prices and drafts never go in it.** The command line refuses a data folder inside the repository.

## Run a workflow

```sh
export AGENCY_DATA=~/agency-data            # outside this repository
# 1. For each collection: save its rows from the command center's database, one JSON row per line, then
node agency.mjs import content rows.txt
# 2. Start a run. It refuses when a limit or a switch says no
node agency.mjs run weekly-strategy alex "Sunday run"
# 3. For each step, read the agent's instructions with only the records it may see
node agency.mjs brief atlas gulf-competitors
# 4. Save the work through the agent that did it
node agency.mjs put atlas research.write research/market-gulf gulf.json
node agency.mjs content social map-offer waiting
node agency.mjs finish <run> done result.json
# 5. Send exactly these files back to the database, then
node agency.mjs outbox
node agency.mjs sent
```

`node agency.mjs help` lists every command. `node --test` runs the tests.

A write to the database carries the version it was based on, so a change the owner made in the meantime is never overwritten. When it is refused, import that collection again and redo the step.

## Publish an approved post

1. Import `content`, `approvals`, `config` and `integrations`.
2. Ask `node agency.mjs whynot content <id>`. Go on only when the reason is `null`. When a blocker is solved, remove it first with `put` and `{"blockedBy": null}`.
3. Schedule the post with the connected tool, using the exact stored copy and picture.
4. Record the tool's id: `node agency.mjs content social <id> scheduled proof.json`, with `{"proof": {"tool": "Buffer", "id": "..."}}`. The command refuses if the text changed after approval.

## Add a product, market or agent

Products and tasks can be added in the command center. A market is a research record of kind `market` plus a campaign. A role is one call in `build_seed.py`. None of them needs a change in `core.js`.

## Update the command center

Publish `app/index.html` as `index.html`, `core.js` as `core.js`, and post pictures under `posts/`. The page declares `db` (read `admin`, write `owner`) and `user`.
