# Agency architecture

## Choice

The lightest design that really runs, with no spending.

```mermaid
flowchart LR
  O[Owner] -->|approves, sets limits| C[Command center<br>private artifact]
  C <--> D[(Database)]
  T[Claude project threads<br>acting as the 16 agents] --> L[agency.mjs]
  L -->|checked writes| D
  D -->|only what the role may read| L
  T -->|after approval only| X[Buffer, mail, website]
  R[core.js<br>one rule book] --- C
  R --- L
```

| Need | Used | Why not something larger |
| --- | --- | --- |
| Agents that think | Claude project threads | Already part of the owner's plan. An API service would bill per run |
| Storage | The private artifact's database | Live, versioned and signed in. A separate database adds a server, keys and cost |
| Interface | One static page | Works on a phone, no hosting |
| Rules | `core.js`, plain functions | The page, the command line and the tests cannot disagree |

An agent is a role definition, not a program that runs all day. A thread takes a role, reads that role's records, does the step and saves through that role's permissions. Nothing runs in a loop.

## Data

Each collection has required fields that are checked before every write (`COLLECTIONS` in `core.js`): `config`, `agents`, `products`, `knowledge`, `research`, `content`, `campaigns`, `leads`, `approvals`, `experiments`, `metrics`, `integrations`, `tasks`, `runs`, `audit`.

- **Research**: every finding is a fact, an estimate or a hypothesis. The first two need a source and the date it was read.
- **Knowledge**: verified fact, owner-approved assumption, hypothesis or outdated, with versions. New information that disagrees is flagged for the owner and never replaces the old silently. Outdated knowledge is not given to agents.
- **Metrics**: a missing number is stored as missing and shown as "Not measured".

## Flows

Content: idea, brief, approved brief, copy, production, quality check, waiting, approved, scheduled, published, measured.

Leads: identified, researched, qualified, contact drafted, contact approved, contacted, responded, interested, meeting proposed, meeting booked, discovery completed, proposal sent, won, lost, nurture.

Steps that touch the outside world need proof from the tool: a post id, a message id, a booking confirmation.

## Scores

- **Ideas** get two scores, sales potential and reach potential. Priority is 70% sales and 30% reach, less effort.
- **Past results** move an idea by at most 10 points, or 3 while no pattern has at least three posts.
- **Leads** get seven factors from 0 to 3, each with a reason. Unknown factors are listed as unknown. The total is rounded to 5. "Strong" needs a sign of buying intent.

## Known limits

- Agents act when a thread runs: on request, or in a scheduled run. They do not watch events in real time.
- The command center and Claude write to the database as the owner. Approvals given on the page are marked `page`; approvals given in conversation are marked `thread` and carry the message as evidence. This gives a trail, not cryptographic proof.
- The version fingerprint detects changes. It is not a security signature. Replacing a picture file under the same name is not detected, so a new picture gets a new name.
- Token use per run is not reported by the platform and shows as "Not measured".
- If the owner later wants work that reacts within minutes, the same `core.js` can sit behind a small server. That would cost money and need keys.
