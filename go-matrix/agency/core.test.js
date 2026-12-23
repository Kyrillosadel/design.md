import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import * as c from './core.js'
import { Store, run } from './agency.mjs'

const now = Date.parse('2026-12-23T12:00:00Z')
const seed = f => JSON.parse(fs.readFileSync(new URL(`./seed/${f}.json`, import.meta.url)))
const base = () => ({ agents: seed('agents'), config: seed('config'), integrations: seed('integrations'), products: seed('products'), content: {}, leads: {}, approvals: {}, metrics: {}, runs: {}, campaigns: {}, knowledge: {}, research: {}, tasks: {}, experiments: {}, audit: {} })
const refused = (fn, re) => assert.throws(fn, e => e instanceof c.Refused && re.test(e.message))
const factors = { audience: 5, hook: 3, share: 2, business: 5, effort: 1, different: 3, conversion: 5, trend: 1 }
const copy = 'Send us how you work today and we draw it as one page.\nhttps://www.gomatrixco.com/book/\n\nGO Matrix | Contact us\ninfo@gomatrixco.com\n+201274159805\n#ERP'
const idea = { title: 'System map', stage: 'idea', audience: 'Owners', market: 'Egypt', language: 'en', platform: 'Facebook', pillar: 'Business problems', topic: 'Excel', hook: 'Who has the real file?', format: 'Image', cta: 'Book a call', why: 'Buyers say it', factors }
const lead = { company: 'Test Co', country: 'Egypt', industry: 'Trading', offering: 'custom-systems', source: 'Directory', evidence: [{ text: 'Has 20 staff', url: 'https://example.com' }], stage: 'identified', nextAction: 'Research',
  factors: Object.fromEntries(Object.keys(c.LEAD_FACTORS).map(k => [k, { level: 2, why: 'Seen on their site' }])) }
const step = (s, fn, args) => c.applyWrites(s, fn(s, { now, ...args }))

const toWaiting = () => {
  let s = { ...base(), content: { p1: idea } }
  s = step(s, c.moveContent, { id: 'p1', to: 'brief', by: 'nova', set: { brief: { message: 'One map' } } })
  s = step(s, c.moveContent, { id: 'p1', to: 'brief_approved', by: 'alex' })
  s = step(s, c.moveContent, { id: 'p1', to: 'script', by: 'script', set: { copy } })
  s = step(s, c.moveContent, { id: 'p1', to: 'review', by: 'nova', set: { assets: ['a.png'] } })
  return step(s, c.moveContent, { id: 'p1', to: 'waiting', by: 'social' })
}
const waitingId = s => Object.keys(s.approvals).find(k => s.approvals[k].status === 'waiting')

test('sixteen agents, each complete, with known actions and handoffs', () => {
  const agents = seed('agents')
  assert.equal(Object.keys(agents).length, 16)
  for (const [id, a] of Object.entries(agents)) {
    assert.deepEqual(c.validate('agents', a), [], id)
    for (const x of a.actions) assert.ok(c.INTERNAL_ACTIONS.includes(x) || x in c.EXTERNAL_ACTIONS, `${id} ${x}`)
    for (const r of a.reads) assert.ok(r in c.COLLECTIONS, `${id} reads ${r}`)
    for (const h of a.handoff) assert.ok(agents[h.to], `${id} hands to ${h.to}`)
  }
  for (const w of Object.values(seed('workflows'))) for (const [who] of w.steps) assert.ok(agents[who], who)
})

test('seed records are valid', () => {
  for (const n of ['products', 'integrations']) for (const [id, d] of Object.entries(seed(n))) if (id !== '_template') assert.deepEqual(c.validate(n, d), [], id)
})

test('1. research is saved only with sources', () => {
  const r = { title: 'Egypt', kind: 'market', summary: 's', date: '2026-12-23', by: 'atlas', findings: [{ type: 'fact', text: 'x' }] }
  assert.match(c.validate('research', r).join(), /needs a source/)
  r.findings = [{ type: 'fact', text: 'x', source: 'https://example.com', read: '2026-12-23' }, { type: 'hypothesis', text: 'y' }]
  assert.deepEqual(c.validate('research', r), [])
})

test('2. ideas keep reach and sales apart, and priority leans on sales', () => {
  const viral = c.scoreIdea({ ...factors, hook: 5, share: 5, trend: 5, audience: 1, business: 1, conversion: 0 }), sale = c.scoreIdea(factors)
  assert.ok(viral.reach > sale.reach && sale.sales > viral.sales && sale.priority > viral.priority)
})

test('3-5. content goes from idea to approval and no agent can approve it', () => {
  let s = toWaiting()
  assert.equal(s.content.p1.stage, 'waiting')
  refused(() => c.moveContent(s, { id: 'p1', to: 'approved', by: 'alex', now }), /only through the owner/)
  refused(() => c.decideApproval(s, { id: waitingId(s), decision: 'approved', by: 'alex', via: 'page', now }), /Only the owner/)
  refused(() => c.decideApproval(s, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'thread', now }), /needs the message/)
  s = step(s, c.decideApproval, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'page' })
  assert.equal(s.content.p1.stage, 'approved')
})

test('a brief needs content and the right agent', () => {
  const s = { ...base(), content: { p1: { ...idea, stage: 'brief' } } }
  refused(() => c.moveContent(s, { id: 'p1', to: 'brief_approved', by: 'alex', now }), /no brief/)
  refused(() => c.moveContent(s, { id: 'p1', to: 'brief_approved', by: 'script', now }), /not allowed/)
})

test('an approval covers only the exact version the owner saw', () => {
  let s = toWaiting()
  const changed = c.applyWrites(s, [{ op: 'merge', path: 'content/p1', data: { copy: copy + '!' } }])
  refused(() => c.decideApproval(changed, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'page', now }), /changed after/)
  s = step(s, c.decideApproval, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'page' })
  s = c.applyWrites(s, [{ op: 'merge', path: 'content/p1', data: { copy: copy + '!' } }])
  refused(() => c.moveContent(s, { id: 'p1', to: 'scheduled', by: 'social', now, proof: { id: 'x' } }), /exact version/)
})

test('6. publishing needs approval, a connected tool and its proof', () => {
  let s = toWaiting()
  assert.match(c.whyNotPublish(s, 'p1'), /not approved/)
  s = step(s, c.decideApproval, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'page' })
  assert.equal(c.whyNotPublish(s, 'p1'), null)
  refused(() => c.moveContent(s, { id: 'p1', to: 'scheduled', by: 'social', now }), /must confirm/)
  assert.match(c.whyNotPublish({ ...s, integrations: { buffer: { ...s.integrations.buffer, status: 'missing' } } }, 'p1'), /Buffer is missing/)
  assert.match(c.whyNotPublish({ ...s, config: { ...s.config, controls: { publishing: false } } }, 'p1'), /switched off/)
  s = step(s, c.moveContent, { id: 'p1', to: 'scheduled', by: 'social', proof: { id: 'buf1' } })
  assert.equal(s.content.p1.proof.id, 'buf1')
})

test('quality check stops unproven claims and missing contact details', () => {
  const bad = t => c.lintContent({ ...idea, copy: t }).filter(p => p.level === 'error').map(p => p.text).join()
  assert.equal(bad(copy), '')
  assert.match(bad(copy + ' See what our clients are saying'), /Speaks for clients/)
  assert.match(bad(copy + ' Guaranteed'), /promise/)
  assert.match(bad(copy + ' one-click e-invoice'), /not confirmed/)
  assert.match(bad('Hello'), /contact details/)
  assert.match(c.lintContent({ ...idea, language: 'ar-EG', copy }).map(p => p.text).join(), /left-to-right/)
  assert.match(c.lintContent({ ...idea, platform: 'Website', copy: 'Call +20 1274159805' }).map(p => p.text).join(), /never show a phone/)
  assert.match(bad(copy + ' GOldMatrix tracks gold prices'), /not public/)
})

test('7 and 12. unknown numbers stay unknown and zero stays zero', () => {
  const k = c.kpis(base())
  assert.equal(k.visits.value, null); assert.equal(k.reach.value, null); assert.equal(k.conversion.value, null)
  assert.equal(k.booked.value, 0); assert.equal(k.won.value, 0)
  const s = { ...base(), metrics: { a1: { source: 'Buffer', date: '2026-12-20', readings: { p1: { platform: 'Facebook', values: { reach: 5, clicks: null } } } }, a2: { source: 'Buffer', date: '2026-12-22', readings: { p1: { platform: 'Facebook', values: { reach: 9, clicks: null } } } } } }
  assert.equal(c.kpis(s).reach.value, 9, 'the newest reading only'); assert.equal(c.kpis(s).clicks.value, null)
})

test('8. a lead score explains itself and shows what is unknown', () => {
  const r = c.scoreLead({ ...lead.factors, intent: null })
  assert.equal(r.score % 5, 0); assert.deepEqual(r.unknown, ['Buying intent']); assert.equal(r.reasons.length, 6)
  assert.equal(c.scoreLead({ ...lead.factors, evidence: { level: 0, why: 'none' } }).qualified, false)
  refused(() => c.scoreLead({ industry: { level: 2 } }), /say why/)
})

const drafted = () => {
  let s = { ...base(), leads: { l1: lead } }
  s = step(s, c.moveLead, { id: 'l1', to: 'researched', by: 'sales' })
  s = step(s, c.moveLead, { id: 'l1', to: 'qualified', by: 'sales' })
  refused(() => c.moveLead(s, { id: 'l1', to: 'contact_drafted', by: 'sales', now, set: { outreach: { body: 'Hi' } } }), /verified facts/)
  s = step(s, c.moveLead, { id: 'l1', to: 'contact_drafted', by: 'sales', set: { outreach: { channel: 'Email', body: 'You have 20 staff. Reply "no" and I will not write again.', basedOn: ['Has 20 staff'] } } })
  return step(s, c.requestApproval, { by: 'sales', action: 'outreach.send', ref: 'leads/l1', summary: 'Message' })
}

test('9-10. outreach moves only with approval, the owner switch and proof', () => {
  let s = drafted()
  refused(() => c.moveLead(s, { id: 'l1', to: 'contact_approved', by: 'sales', now }), /only through the owner/)
  s = step(s, c.decideApproval, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'thread', evidence: 'msg' })
  assert.equal(s.leads.l1.stage, 'contact_approved')
  refused(() => c.moveLead(s, { id: 'l1', to: 'contacted', by: 'sales', now, proof: { id: 'm' } }), /switched off/)
  s.config = { ...s.config, controls: { ...s.config.controls, outreach: true } }
  refused(() => c.moveLead(s, { id: 'l1', to: 'contacted', by: 'sales', now }), /must confirm/)
  assert.match(c.whyNotContact(c.applyWrites(s, [{ op: 'merge', path: 'leads/l1', data: { doNotContact: true } }]), 'l1'), /asked not/)
  s = step(s, c.moveLead, { id: 'l1', to: 'contacted', by: 'sales', proof: { id: 'm' } })
  assert.equal(s.leads.l1.stage, 'contacted')
})

test('11. a meeting is booked only with a booking confirmation', () => {
  const s = { ...base(), leads: { l1: { ...lead, stage: 'interested' } } }
  refused(() => c.moveLead(s, { id: 'l1', to: 'meeting_booked', by: 'sales', now }), /confirmation/)
  refused(() => c.moveLead(s, { id: 'l1', to: 'meeting_booked', by: 'owner', now, proof: { source: 'chat', id: '1', startsAt: 'x' } }), /confirmation/)
  const t = step(s, c.moveLead, { id: 'l1', to: 'meeting_booked', by: 'sales', proof: { source: 'zoho-bookings', id: 'B1', startsAt: '2026-12-28T10:00:00Z' } })
  assert.equal(c.kpis(t).booked.value, 1)
  refused(() => c.moveLead({ ...t, leads: { l1: { ...lead, stage: 'proposal_sent' } } }, { id: 'l1', to: 'won', by: 'sales', now }), /Only the owner/)
})

test('13. results change what is recommended next, gently while the sample is small', () => {
  const s = base(), readings = {}
  s.metrics.m = { source: 'Buffer', date: '2026-12-22', readings }
  for (let i = 0; i < 4; i++) {
    s.content[`f${i}`] = { ...idea, stage: 'published' }; s.content[`l${i}`] = { ...idea, platform: 'LinkedIn', stage: 'published' }
    readings[`f${i}`] = { platform: 'Facebook', values: { reach: 100 + i, reactions: 3 } }
    readings[`l${i}`] = { platform: 'LinkedIn', values: { reach: 5, reactions: 0 } }
  }
  s.content.a = { ...idea }; s.content.b = { ...idea, platform: 'LinkedIn' }
  const ranked = c.rankIdeas(s)
  assert.equal(ranked[0].id, 'a'); assert.ok(ranked[0].score.priority > ranked[1].score.priority); assert.match(ranked[0].learned.join(), /Facebook/)
  const small = { ...s, metrics: { m: { ...s.metrics.m, readings: { f0: readings.f0, l0: readings.l0 } } } }
  assert.ok(Math.abs(c.learnedLift(small, s.content.a).lift) <= 3)
  assert.ok(c.recommend(s).some(r => /Facebook/.test(r.text)))
})

test('15. limits stop runaway work and any spending', async () => {
  let s = base()
  s = step(s, c.startRun, { workflow: 'w', trigger: 'manual', by: 'alex' })
  s = c.applyWrites(s, c.startRun(s, { workflow: 'w', trigger: 'manual', by: 'alex', now: now + 6e4 }))
  refused(() => c.startRun(s, { workflow: 'w', trigger: 'manual', by: 'alex', now: now + 12e4 }), /already ran/)
  assert.match(c.whyNotSpend(s, 1, now), /limit is 0/); assert.equal(c.whyNotSpend(s, 0, now), null)
  const failed = Object.fromEntries([1, 2, 3].map(d => [`r${d}`, { workflow: 'w', status: 'failed', startedAt: `2026-12-1${d}T00:00:00Z` }]))
  assert.match(c.whyNotRun({ ...base(), runs: failed }, 'w', now), /failures in a row/)
  assert.match(c.whyNotRun({ ...base(), config: { controls: { agency: false } } }, 'w', now), /paused/)
  let calls = 0
  await assert.rejects(c.withRetries(() => { calls++; throw new Error('down') }, { wait: async () => {} })); assert.equal(calls, 3)
  calls = 0
  await assert.rejects(c.withRetries(() => { calls++; throw new c.Refused('no') }, { wait: async () => {} })); assert.equal(calls, 1, 'a refusal is never retried')
})

test('owner settings win, and external actions always need approval', () => {
  const s = base()
  assert.equal(c.can(s, 'social', 'post.publish'), true); assert.equal(c.can(s, 'hook', 'post.publish'), false)
  s.config.permissions = { social: { 'post.publish': false } }
  assert.equal(c.can(s, 'social', 'post.publish'), false)
  s.agents.nova = { ...s.agents.nova, paused: true }; assert.equal(c.can(s, 'nova', 'brief.write'), false)
  for (const a of Object.keys(c.EXTERNAL_ACTIONS)) assert.equal(c.requiresApproval(a), true)
})

test('knowledge conflicts are flagged, versions kept, outdated facts hidden from agents', () => {
  const k = body => ({ title: 'Invoice', body, status: 'fact', source: 'owner', version: 1 })
  let s = c.applyWrites(base(), c.writeKnowledge(base(), { id: 'k1', doc: k('No'), by: 'atlas', now }))
  s = c.applyWrites(s, c.writeKnowledge(s, { id: 'k1', doc: k('Yes'), by: 'atlas', now }))
  assert.equal(s.knowledge.k1.body, 'No'); assert.equal(s.knowledge.k1.conflict.body, 'Yes')
  refused(() => c.writeKnowledge(s, { id: 'k1', doc: k('Yes'), by: 'atlas', now, resolve: true }), /Only the owner/)
  s = c.applyWrites(s, c.writeKnowledge(s, { id: 'k1', doc: k('Yes'), by: 'owner', now, resolve: true }))
  assert.equal(s.knowledge.k1.version, 2); assert.equal(s.knowledge.k1.history[0].body, 'No')
  s.knowledge.k2 = { ...k('old'), status: 'outdated' }
  const ctx = c.contextFor(s, 'script')
  assert.ok(ctx.reads.knowledge.k1 && !ctx.reads.knowledge.k2); assert.equal(ctx.reads.leads, undefined, 'the writer never sees leads')
})

test('older posts are recorded only with the publishing tool\'s id, and a blocker holds a post', () => {
  const doc = { ...idea, stage: 'published', copy }
  refused(() => c.adoptPost(base(), { id: 'o', doc, by: 'oracle', now }), /tool's id/)
  assert.equal(c.applyWrites(base(), c.adoptPost(base(), { id: 'o', doc: { ...doc, proof: { tool: 'Buffer', id: '1' } }, by: 'oracle', now })).content.o.adopted, true)
  assert.match(c.whyNotPublish({ ...base(), content: { p: { ...idea, blockedBy: 'The booking page is not live' } } }, 'p'), /not live/)
})

test('a good fit without any sign of intent is promising, not strong', () => {
  const f = Object.fromEntries(Object.keys(c.LEAD_FACTORS).map(k => [k, { level: 3, why: 'x' }]))
  assert.equal(c.scoreLead(f).band, 'Strong'); assert.equal(c.scoreLead({ ...f, intent: null }).band, 'Promising')
})

test('every action is logged, and the owner and the team never share a log', () => {
  let s = toWaiting()
  s = step(s, c.decideApproval, { id: waitingId(s), decision: 'approved', by: 'owner', via: 'page', note: 'Good' })
  assert.deepEqual(Object.keys(s.audit).sort(), ['2026-12-23-owner', '2026-12-23-team'])
  const log = c.auditLog(s)
  assert.equal(log.length, 6)
  assert.ok(log.some(e => e.actor === 'owner' && e.action === 'approval.approved' && e.note === 'Good'))
})

test('links carry the campaign so an enquiry can be traced', () => {
  assert.equal(c.utm('https://www.gomatrixco.com/ar/book/?src=fb1', { source: 'Facebook', campaign: 'System Map', content: 'Post 1' }),
    'https://www.gomatrixco.com/ar/book/?src=fb1&utm_source=facebook&utm_medium=social&utm_campaign=system-map&utm_content=post-1')
})

test('14. command line: starts, guards permissions, logs, and prepares the exact writes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-')), st = new Store(dir), f = path.join(dir, 'in.json'), put = d => (fs.writeFileSync(f, JSON.stringify(d)), f)
  run(st, ['init'], now)
  assert.equal(run(st, ['check'], now).agents, 16)
  assert.throws(() => run(st, ['put', 'hook', 'lead.write', 'leads/x', put(lead)], now), /not allowed/)
  assert.throws(() => run(st, ['put', 'hook', 'idea.write', 'leads/x', put(lead)], now), /cannot change leads/)
  assert.throws(() => run(st, ['put', 'hook', 'idea.write', 'content/x', put({ ...idea, stage: 'approved' })], now), /command to change stage/)
  assert.throws(() => run(st, ['put', 'hook', 'idea.write', 'content/../x', put(idea)], now), /valid record name|not allowed|missing/)
  run(st, ['put', 'hook', 'idea.write', 'content/x', put(idea)], now)
  const out = run(st, ['outbox'], now)
  assert.ok(out.some(w => w.path === 'content/x') && out.some(w => w.path.startsWith('audit/')))
  run(st, ['sent'], now); assert.equal(run(st, ['outbox'], now).length, 0)
  run(st, ['put', 'hook', 'idea.write', 'content/x', put({ hook: 'New' })], now + 1000)
  assert.equal(run(st, ['outbox'], now).find(w => w.path === 'content/x').ifVersion, 1)
  fs.rmSync(dir, { recursive: true })
})
