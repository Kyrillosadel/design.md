# Integrations

The live registry, with status and errors, is in the command center under Connections. Defaults are in `go-matrix/agency/seed/integrations.json`. Checked on 23 December 2026.

| Service | Purpose | Status | Sign-in and access | Limits |
| --- | --- | --- | --- | --- |
| Buffer | Schedule posts and read results on Facebook, Instagram and LinkedIn | Connected | Owner's connector: posts, channels, analytics | Free plan: 3 channels, 10 waiting posts each, no first comments |
| Zoho Mail | Read replies, send approved messages | Connected | Owner's connector: mail | Outreach is switched off |
| GitHub | Code and review | Connected | Owner's GitHub app: this repository | Public repository, code only |
| Picture and video rendering | Posts, reels, voices | Connected | None, runs from code | Paid generators stay off |
| Website hosting | gomatrixco.com on Cloudflare Pages | Partly | Owner's sign-in on their computer | Backup and approval before each deploy |
| Google Search Console | Searches that show the site | Partly | Verified by the owner | The agency cannot read it directly |
| Zoho Bookings | Times and confirmed calls | Partly connected: live on the booking pages since 23 December 2026, video link still to set | A public booking page made by the owner | Free plan: one person, one event type, one calendar |
| Cloudflare Web Analytics | Visits and referrers | Partly connected: counting since 23 December 2026, read in the dashboard | Owner's Cloudflare dashboard | Free, no personal tracking |
| YouTube, X | Longer demos, posts | Missing | Not needed for the first sprint | X needs a free Buffer channel |
| TikTok, all ads | | Off | The owner's decision | Spending limit is zero |

## What the owner needs to set up

**Zoho Bookings.** A call is counted as booked only when a booking tool confirms it.
1. Sign in at zoho.com/bookings with the company account and stay on the free plan.
2. Create one event: 20 minutes, online, with company name and "What wastes the most time?" as questions.
3. Send the public link in the project. It goes into `BOOKING_URL` in `go-matrix/build_pages.py`, and the pages are built again.

**Cloudflare Web Analytics.** On since 23 December 2026. It shows which sites bring visitors. How it was turned on:
1. Open the Cloudflare dashboard, then Workers and Pages, then the project `gomatrix`.
2. Open Metrics and turn on Web Analytics. It starts with the next deploy.

## When something is unavailable

- Publishing refuses with the reason, and the post keeps its approved text ready to copy.
- Without a booking tool, the form on the booking page writes the request as an email to info@gomatrixco.com. That is an enquiry, not a booked call.
- Missing numbers show as "Not measured".

## Tracing a call to a post

Each post links to the booking page with `?src=<post>`. The form adds that reference to the request. `utm()` in `core.js` adds campaign tags for analytics tools that read them. Someone who types the address by hand cannot be traced.
