# Implementation roadmap

Status on 23 December 2026. "Works" means it was run or tested, not only written.

| Phase | Built and works | Tested by | Still open |
| --- | --- | --- | --- |
| 1. Audit and architecture | Audit, architecture, data model | | |
| 2. Core platform | Command center, database with owner-only writing, knowledge with versions and conflicts, log, limits | Unit tests, browser run on phone and desktop, database read-back | |
| 3. AI team | 16 roles, permissions, handoffs, tasks, context limited per role | Unit tests | Agents run when a thread runs, not all day |
| 4. Intelligence | Market profiles, competitors, buyers, format trends, all sourced | First run saved | Gulf competitors. No Egyptian survey of owners found yet |
| 5. Content studio | Idea to approval, quality check, calendar, first three posts with pictures | Unit tests, first run | Publishing waits for the owner's approval |
| 6. Leads and conversion | Pipeline, scoring with reasons, drafting rules, booking pages in two languages | Unit tests, browser check | Booking tool and live pages need the owner. Outreach is off |
| 7. Analytics | Results from Buffer, unknown kept apart from zero, results change idea ranking | Unit tests, first import | Website analytics is not connected |
| 8. Reliability | Limits, retries, stop after failures, refusals with reasons | Unit tests | A first scheduled run |

## Acceptance criteria

| # | Workflow | Evidence |
| --- | --- | --- |
| 1 | Sourced research report | Test 1, saved reports |
| 2 | Content opportunity with a reason | Test 2, ranked ideas |
| 3 to 5 | Brief, script, approval | Tests 3-5, three posts waiting for the owner |
| 6 | Publish, or show why not | Test 6, reason on each card |
| 7 | Real performance data | Test 7, first import from Buffer |
| 8 | Lead with explained qualification | Test 8, first scored list |
| 9, 10 | Outreach and movement after approval | Tests 9-10 only. Not run on real companies, because the owner paused outreach |
| 11 | Meeting only after confirmation | Test 11 only. No booking tool is connected |
| 12 | Results without invention | Test 7 and 12 |
| 13 | Results change recommendations | Test 13, ranking shows the reason |
| 14 | Connection status | Connections page, test 14 |
| 15 | Cost control and log | Test 15, Controls page |

## Next

1. The owner approves the offer, the booking pages and the first posts.
2. The owner creates the booking page and turns on analytics.
3. First weekly run on Sunday. After six posts: keep, change or stop.
4. Then the freight campaign, and the Gulf once there is proof.
