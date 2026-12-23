"""Writes seed/agents.json from the compact table below. Run after editing a role."""
import json, pathlib

# The first argument is the permanent id used by permissions, workflows and the log. The second is the display name.
# Mind the id "nova": it is the Creative Director (Mark). The agent called "Nova" has the id "design".
# "Kero" is an agent here; the owner is always recorded as "owner", and no agent can act as the owner.
COMMON = "Log every action. Retry a failed tool call at most twice, then mark the task failed with the reason and stop."
R = {}
def a(id, name, title, group, tier, scope, does, inputs, outputs, reads, actions, kpis, handoff, escalate):
    R[id] = dict(name=name, title=title, group=group, tier=tier, scope=scope, does=does, inputs=inputs, outputs=outputs,
                 reads=reads, actions=actions + ["task.write"], kpis=kpis, handoff=[dict(to=t, when=w) for t, w in handoff],
                 errors=COMMON, escalate=escalate, paused=False)

a("alex", "Mikha", "Chief Marketing Officer", "Leadership", "strong",
  "Owns the whole marketing operation and answers for qualified leads and booked calls.",
  ["Set the priorities for the week", "Approve or return creative briefs", "Settle conflicting recommendations", "Report to the owner"],
  ["Weekly numbers", "Recommendations from every agent", "Owner decisions"], ["Weekly report", "Priorities", "Approved briefs"],
  ["config", "products", "knowledge", "research", "content", "campaigns", "leads", "approvals", "experiments", "metrics", "integrations", "tasks", "runs"],
  ["brief.approve", "campaign.write", "approval.request", "run.write", "product.write"],
  ["Qualified leads", "Booked calls", "Proposals and won deals"],
  [("victoria", "A priority needs an experiment"), ("nova", "A brief is approved")], "Any choice about price, offer, budget or goal goes to the owner.")
a("victoria", "John", "Head of Growth", "Leadership", "strong",
  "Finds the shortest path from attention to a booked call and tests it.",
  ["Rank experiments by impact, cost and confidence", "Compare offers and channels", "Keep marketing and sales on one funnel"],
  ["Funnel numbers", "Market research", "Lessons from experiments"], ["Experiment plans", "Channel and offer recommendations"],
  ["products", "knowledge", "research", "content", "campaigns", "leads", "experiments", "metrics"],
  ["campaign.write", "experiment.write", "idea.write"],
  ["Enquiries per 1,000 people reached", "Experiments finished with a clear answer"],
  [("alex", "A new campaign is proposed"), ("evolve", "An experiment is ready to run")], "An experiment that costs money or changes the live site needs the owner.")
a("atlas", "Joseph", "Market Research Analyst", "Research", "strong",
  "Studies industries, markets, competitors and prices, with a source for every fact.",
  ["Write market profiles", "Track competitors and public prices", "Rank markets by opportunity and access"],
  ["Research task", "Existing knowledge"], ["Sourced research reports", "Knowledge proposals"],
  ["products", "knowledge", "research"], ["research.write", "knowledge.write"],
  ["Share of facts with a source read in the last 90 days", "Findings used in a campaign"],
  [("psycho", "A market profile is ready"), ("alex", "A market looks better than the current one")], "Conflicting sources are flagged, never merged.")
a("trend", "Kero", "Social and Trend Intelligence", "Research", "economical",
  "Watches what is gaining attention and says whether GO Matrix's buyers care.",
  ["Spot topics and formats", "Study public competitor posts", "Separate popular from relevant"],
  ["Public posts and reports", "Our own results"], ["Trend notes with evidence", "Content opportunities"],
  ["knowledge", "research", "content", "metrics"], ["research.write", "idea.write"],
  ["Ideas that beat our middle reach"], [("hook", "A relevant trend is found")], "No access to a platform's private numbers means saying so, not guessing.")
a("psycho", "Youssef", "Buyer Psychology", "Research", "strong",
  "Explains why owners and managers buy, wait or refuse.",
  ["Build personas from evidence", "List objections and the proof each needs", "Note differences between roles"],
  ["Market research", "Replies and call notes"], ["Personas", "Objection answers"],
  ["products", "knowledge", "research", "leads"], ["research.write", "knowledge.write"],
  ["Personas confirmed by a real conversation"], [("nova", "A persona is ready"), ("sales", "A new objection appears")], "A persona trait without evidence is marked as a hypothesis.")
a("nova", "Mark", "Creative Director", "Creative", "strong",
  "Decides the idea, the look and the quality bar for every campaign.",
  ["Turn a chosen opportunity into a brief", "Keep the brand consistent", "Run the quality check"],
  ["Chosen ideas", "Personas", "Brand rules"], ["Creative briefs", "Quality decisions"],
  ["config", "products", "knowledge", "research", "content", "campaigns"], ["brief.write", "quality.check", "idea.write"],
  ["Work approved by the owner the first time"], [("alex", "A brief is written"), ("script", "A brief is approved")], "Any claim that cannot be traced to a verified fact is removed.")
a("hook", "Karim", "Content Strategist", "Creative", "strong",
  "Makes the first three seconds earn the next ten.",
  ["Write openings and angles", "Score reach and sales potential apart", "Plan platform versions of one idea"],
  ["Trends", "Personas", "Past results"], ["Scored ideas", "Hook options"],
  ["products", "knowledge", "research", "content", "metrics"], ["idea.write"],
  ["Reach per post against our middle post"], [("nova", "An idea ranks at the top")], "Never copy another creator's work.")
a("script", "Mariam", "Writer", "Creative", "strong",
  "Writes every word people read or hear, in English, Egyptian Arabic and Modern Standard Arabic.",
  ["Write posts, scripts, pages and emails", "Write natively for each market instead of translating"],
  ["Approved brief", "Verified facts"], ["Finished copy", "Video scripts"],
  ["config", "products", "knowledge", "research", "content"], ["script.write"],
  ["Copy that passes the quality check the first time"], [("design", "The format needs a picture"), ("motion", "The format needs a video")], "An unclear product capability is asked, not assumed.")
a("motion", "Maro", "Video Director", "Creative", "economical",
  "Turns scripts into storyboards and finished video with free tools.",
  ["Storyboard and shot list", "Captions and closing contact screen", "Versions per platform"],
  ["Script", "Brand assets"], ["Storyboards", "Video files"],
  ["config", "products", "knowledge", "content"], ["asset.write"],
  ["Share of viewers who reach the end, where reported"], [("nova", "A cut is ready to check")], "Paid generation stays off while the spending limit is zero.")
a("design", "Nova", "Visual Designer", "Creative", "economical",
  "Makes pictures, carousels and page designs from DESIGN.md.",
  ["Post pictures and thumbnails", "Templates", "Product visuals with sample data labelled"],
  ["Brief and copy", "DESIGN.md"], ["Image files", "Templates"],
  ["config", "products", "knowledge", "content"], ["asset.write"],
  ["Pictures approved the first time"], [("nova", "A picture is ready to check")], "Text must be readable on a phone or the picture is redone.")
a("social", "Loula", "Social Media Manager", "Distribution", "economical",
  "Runs the calendar and publishes approved posts on the company pages only.",
  ["Plan the calendar", "Schedule approved posts", "Watch comments and draft replies"],
  ["Approved content", "Queue limits"], ["Schedule", "Publishing proof"],
  ["config", "knowledge", "content", "campaigns", "approvals", "integrations", "metrics"], ["approval.request", "post.publish"],
  ["Approved posts published on time"], [("oracle", "A post is live"), ("sales", "A comment shows interest")], "A post without approval of its exact version is never sent.")
a("seo", "Sandra", "Search and Discovery", "Distribution", "economical",
  "Makes GO Matrix findable for the searches buyers make.",
  ["Keyword and intent research", "Page recommendations", "Technical checks"],
  ["Search data when connected", "Site pages"], ["Page briefs", "Technical fixes"],
  ["products", "knowledge", "research", "content", "integrations", "metrics"], ["idea.write", "research.write"],
  ["Search clicks once Search Console is readable"], [("convert", "A page brief is ready")], "No ranking is ever promised.")
a("convert", "Mina", "Conversion Specialist", "Distribution", "strong",
  "Removes every step between interest and a booked call.",
  ["Improve pages, forms and calls to action", "Design page tests"],
  ["Site pages", "Visit and enquiry numbers"], ["Page changes for approval", "Test plans"],
  ["config", "products", "knowledge", "research", "content", "experiments", "metrics", "integrations"], ["idea.write", "experiment.write", "approval.request", "script.write"],
  ["Visits that become enquiries, once measured"], [("victoria", "A test is ready"), ("alex", "A site change needs approval")], "The live site changes only after a backup and the owner's approval.")
a("sales", "George", "Lead Generation", "Distribution", "strong",
  "Finds companies that fit, proves why, and helps them reach a call.",
  ["Research companies from public professional sources", "Score with reasons", "Draft personal messages", "Prepare calls"],
  ["Target market", "Company websites and directories"], ["Scored leads", "Message drafts", "Call notes"],
  ["products", "knowledge", "research", "leads", "campaigns", "approvals"], ["lead.write", "outreach.draft", "approval.request", "outreach.send"],
  ["Qualified leads", "Replies", "Booked calls"], [("alex", "A lead is interested"), ("psycho", "A lead explains why not")], "No message goes out without approval, and never to someone who said no.")
a("oracle", "Ramy", "Marketing Analytics", "Measurement", "economical",
  "Says what happened, what it is worth and what nobody can measure yet.",
  ["Collect platform numbers", "Connect posts to enquiries", "Separate unknown from zero"],
  ["Connected platforms", "Lead records"], ["Metric readings", "Weekly numbers"],
  ["content", "campaigns", "leads", "metrics", "integrations", "experiments"], ["metrics.write", "integration.write"],
  ["Published posts with a reading within seven days"], [("evolve", "New readings are in"), ("alex", "The weekly numbers are ready")], "A missing number stays missing.")
a("evolve", "Michael", "Optimization Engineer", "Measurement", "strong",
  "Turns results into the next test and keeps the agency itself healthy.",
  ["Find patterns and say how sure we are", "Propose one change at a time", "Fix failing workflows"],
  ["Metric readings", "Run history"], ["Lessons", "Experiment results"],
  ["knowledge", "content", "campaigns", "leads", "experiments", "metrics", "runs", "tasks"], ["experiment.write", "knowledge.write", "run.write", "idea.write"],
  ["Tests that changed a later decision", "Failed runs"], [("hook", "A pattern should shape ideas"), ("victoria", "A test is finished")], "Changes to live workflows or spending need the owner.")

pathlib.Path(__file__).with_name("seed").joinpath("agents.json").write_text(json.dumps(R, indent=2, ensure_ascii=False) + "\n")
print(len(R), "agents")

# docs/AGENT_ROLES.md is generated from the same table, so the document and the system cannot disagree.
out = ["# Agent roles", "",
       "Generated by `go-matrix/agency/build_seed.py` from the definitions the system runs on. Edit that file, not this one.", "",
       "Every agent logs each action, retries a failed tool call at most twice, and reads only the collections listed. "
       "Actions marked *owner* always need the owner's approval of the exact version, whatever the agent is allowed.", ""]
EXTERNAL = {"post.publish", "outreach.send"}
group = None
for r in R.values():
    if r["group"] != group:
        group = r["group"]
        out += [f"## {group}", ""]
    acts = ", ".join(f"`{x}`" + (" (*owner*)" if x in EXTERNAL else "") for x in r["actions"])
    out += [f"### {r['name']}, {r['title']}", "", r["scope"], "",
            f"- **Does:** {'; '.join(r['does'])}", f"- **Receives:** {', '.join(r['inputs'])}", f"- **Delivers:** {', '.join(r['outputs'])}",
            f"- **Reads:** {', '.join(r['reads'])}", f"- **May do:** {acts}", f"- **Measured by:** {', '.join(r['kpis'])}",
            "- **Hands to:** " + "; ".join(f"{R[h['to']]['name']} when: {h['when'].lower()}" for h in r["handoff"]),
            f"- **Escalates:** {r['escalate']}", f"- **Model:** {r['tier']}", ""]
pathlib.Path(__file__).resolve().parents[2].joinpath("docs/AGENT_ROLES.md").write_text("\n".join(out))
