/**
 * GO Matrix marketing agency: the rules every part of the system shares.
 *
 * Pure functions with no dependencies, so the command center page, the command
 * line tool and the tests all run exactly the same code. `state` is always
 * `{ collection: { id: document } }`. Functions that change something return the
 * writes to make and never touch storage themselves.
 */

export const COLLECTIONS = {
  config: { required: [] },
  agents: { required: ['name', 'title', 'group', 'scope', 'reads', 'actions', 'kpis', 'handoff', 'errors'] },
  products: { required: ['name', 'status', 'conversion', 'verified', 'notAllowed'] },
  knowledge: { required: ['title', 'body', 'status', 'source', 'version'], enums: { status: ['fact', 'assumption', 'hypothesis', 'outdated'] } },
  research: { required: ['title', 'kind', 'summary', 'findings', 'date', 'by'], enums: { kind: ['market', 'competitor', 'persona', 'trend', 'report'] } },
  content: { required: ['title', 'stage', 'audience', 'market', 'language', 'platform', 'pillar', 'topic', 'hook', 'format', 'cta', 'why', 'factors'] },
  campaigns: { required: ['name', 'product', 'objective', 'market', 'audience', 'channels', 'offer', 'cta', 'status', 'spend'], enums: { status: ['proposed', 'active', 'paused', 'finished'] } },
  leads: { required: ['company', 'country', 'industry', 'offering', 'source', 'evidence', 'factors', 'stage', 'nextAction'] },
  approvals: { required: ['action', 'ref', 'hash', 'summary', 'requestedBy', 'requestedAt', 'status'], enums: { status: ['waiting', 'approved', 'rejected', 'withdrawn'] } },
  experiments: { required: ['hypothesis', 'change', 'metric', 'minimumSample', 'status'], enums: { status: ['proposed', 'running', 'finished', 'stopped'] } },
  metrics: { required: ['source', 'date', 'readings'] },
  integrations: { required: ['name', 'purpose', 'status', 'auth', 'scopes', 'data', 'actions', 'limits', 'setup'], enums: { status: ['connected', 'partial', 'missing', 'off'] } },
  tasks: { required: ['title', 'agent', 'status', 'createdAt'], enums: { status: ['queued', 'working', 'done', 'failed', 'cancelled'] } },
  runs: { required: ['workflow', 'status', 'startedAt', 'trigger', 'cost'], enums: { status: ['running', 'done', 'failed'] } },
  audit: { required: ['entries'] },
}

export const PILLARS = [
  'Business problems', 'Before and after', 'Software demonstrations', 'Business systems education',
  'AI and automation', 'Industry solutions', 'Freight and FreighMatrix', 'Product development',
  'Management insights', 'Customer stories', 'Behind the scenes', 'Founder and company',
]

/** Actions that stay inside the agency. An agent may do them if its definition lists them. */
export const INTERNAL_ACTIONS = [
  'knowledge.write', 'research.write', 'idea.write', 'brief.write', 'brief.approve', 'script.write', 'asset.write',
  'quality.check', 'campaign.write', 'lead.write', 'outreach.draft', 'metrics.write', 'experiment.write',
  'approval.request', 'task.write', 'integration.write', 'run.write', 'product.write',
]

/** Actions that reach the outside world. Every one needs the owner's approval, whatever an agent is allowed. */
export const EXTERNAL_ACTIONS = {
  'post.publish': 'Publish public content',
  'outreach.send': 'Send a message to someone outside',
  'site.deploy': 'Change the live website',
  'ad.launch': 'Launch paid advertising',
  'budget.change': 'Change a budget',
  'purchase.make': 'Buy something',
  'integration.change': 'Change a production integration',
  'record.sensitive': 'Change a sensitive customer record',
  'claim.publish': 'Make a public claim about customers or results',
  'commitment.make': 'Make a legal, financial or contract commitment',
}

export const requiresApproval = action => action in EXTERNAL_ACTIONS

export class Refused extends Error {
  constructor(message) { super(message); this.name = 'Refused' }
}
const refuse = message => { throw new Refused(message) }

/* ------------------------------------------------------------------ data */

export function validate(collection, doc) {
  const shape = COLLECTIONS[collection]
  if (!shape) return [`Unknown collection "${collection}"`]
  const problems = shape.required.filter(k => doc[k] === undefined || doc[k] === '' || (doc[k] === null && !k.startsWith('spend')))
    .map(k => `${collection}: "${k}" is missing`)
  for (const [k, allowed] of Object.entries(shape.enums ?? {}))
    if (doc[k] !== undefined && !allowed.includes(doc[k])) problems.push(`${collection}: ${k} "${doc[k]}" is not one of ${allowed.join(', ')}`)
  if (collection === 'research') problems.push(...checkFindings(doc.findings))
  if (collection === 'content' && doc.stage && !CONTENT_STAGES.includes(doc.stage)) problems.push(`content: unknown stage "${doc.stage}"`)
  if (collection === 'content' && doc.pillar && !PILLARS.includes(doc.pillar)) problems.push(`content: unknown pillar "${doc.pillar}"`)
  if (collection === 'leads' && doc.stage && !LEAD_STAGES.includes(doc.stage)) problems.push(`leads: unknown stage "${doc.stage}"`)
  return problems
}

/** A finding is a fact only with a source and the date it was read. */
function checkFindings(findings) {
  if (!Array.isArray(findings) || !findings.length) return ['research: needs at least one finding']
  return findings.flatMap((f, i) => {
    const at = `research finding ${i + 1}`
    if (!['fact', 'estimate', 'hypothesis'].includes(f.type)) return [`${at}: type must be fact, estimate or hypothesis`]
    if (f.type !== 'hypothesis' && !(f.source?.startsWith('https://') || f.source?.startsWith('internal:'))) return [`${at}: a ${f.type} needs a source`]
    if (f.type !== 'hypothesis' && !f.read) return [`${at}: say when the source was read`]
    return []
  })
}

/** Stable fingerprint of what the owner sees, so an approval covers that exact text and nothing later. */
export function hash(value) {
  const sorted = v => Array.isArray(v) ? v.map(sorted)
    : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v
  const s = JSON.stringify(sorted(value)) ?? ''
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

const all = (state, collection) => Object.entries(state[collection] ?? {}).map(([id, d]) => ({ id, ...d }))
const get = (state, collection, id) => state[collection]?.[id] ?? refuse(`${collection}/${id} does not exist`)
const stamp = now => new Date(now).toISOString()

/** One log per day for the owner and one for the team, so the two never write the same document. */
export function auditEntry({ now, actor, action, ref, result = 'done', note = '' }) {
  const at = stamp(now), entry = { at, actor, action, ref, result, note }
  return { op: 'merge', path: `audit/${at.slice(0, 10)}-${actor === 'owner' ? 'owner' : 'team'}`, data: { entries: { [`${at.slice(11, 23).replace(/[:.]/g, '')}-${hash(entry).slice(0, 5)}`]: entry } } }
}

/** Every logged action, newest first. */
export const auditLog = state => all(state, 'audit').flatMap(d => Object.values(d.entries)).sort((a, b) => b.at.localeCompare(a.at))

/* ----------------------------------------------------------- permissions */

/** May this agent do this at all? The owner's setting in config/permissions wins over the definition. */
export function can(state, agentId, action) {
  if (agentId === 'owner') return true
  const agent = state.agents?.[agentId]
  if (!agent || agent.paused) return false
  const setting = state.config?.permissions?.[agentId]?.[action]
  return setting ?? agent.actions.includes(action)
}

const need = (state, agentId, action) =>
  can(state, agentId, action) || refuse(`${agentId} is not allowed to do "${action}"`)

/** Only the collections an agent's job needs, and never outdated knowledge. */
export function contextFor(state, agentId, taskId) {
  const agent = get(state, 'agents', agentId)
  const out = { agent, task: taskId ? get(state, 'tasks', taskId) : null, reads: {} }
  for (const c of agent.reads) {
    out.reads[c] = Object.fromEntries(Object.entries(state[c] ?? {}).filter(([, d]) => c !== 'knowledge' || d.status !== 'outdated'))
  }
  return out
}

/* ------------------------------------------------------------- approvals */

/** What exactly the owner is asked to approve, per kind of thing. */
export function approvable(collection, doc) {
  if (collection === 'content') return { platform: doc.platform, copy: doc.copy, assets: doc.assets ?? [], when: doc.when ?? null }
  if (collection === 'leads') return { company: doc.company, to: doc.contact?.email ?? null, outreach: doc.outreach }
  return doc
}

export function requestApproval(state, { by, action, ref, summary, now }) {
  need(state, by, 'approval.request')
  if (!requiresApproval(action)) refuse(`"${action}" does not need approval`)
  const [collection, id] = ref.split('/')
  const doc = get(state, collection, id)
  const h = hash(approvable(collection, doc))
  const open = all(state, 'approvals').find(a => a.ref === ref && a.action === action && a.status === 'waiting')
  if (open?.hash === h) refuse('This exact version is already waiting for approval')
  const writes = []
  if (open) writes.push({ op: 'merge', path: `approvals/${open.id}`, data: { status: 'withdrawn', decidedAt: stamp(now), note: 'Replaced by a newer version' } })
  writes.push({ op: 'set', path: `approvals/${id}-${h.slice(0, 6)}`, data: { action, ref, hash: h, summary, requestedBy: by, requestedAt: stamp(now), status: 'waiting' } })
  writes.push(auditEntry({ now, actor: by, action: 'approval.request', ref, note: summary }))
  return writes
}

/** Only the owner decides. `via` is "page", or "thread" with the message that said so as evidence. */
export function decideApproval(state, { id, decision, by, via, evidence = '', note = '', now }) {
  if (by !== 'owner') refuse('Only the owner can decide an approval')
  if (!['approved', 'rejected'].includes(decision)) refuse('A decision is approved or rejected')
  if (!['page', 'thread'].includes(via)) refuse('Say where the owner decided: page or thread')
  if (via === 'thread' && !evidence) refuse('An approval given in the thread needs the message it came from')
  const a = get(state, 'approvals', id)
  if (a.status !== 'waiting') refuse(`This request is already ${a.status}`)
  const [collection, docId] = a.ref.split('/')
  if (hash(approvable(collection, get(state, collection, docId))) !== a.hash) refuse('The content changed after this request, so it needs a new one')
  const writes = [{ op: 'merge', path: `approvals/${id}`, data: { status: decision, decidedAt: stamp(now), via, evidence, note } }]
  if (collection === 'content') writes.push({ op: 'merge', path: a.ref, data: { stage: decision === 'approved' ? 'approved' : 'script', ownerNote: note } })
  if (collection === 'leads' && decision === 'approved') writes.push({ op: 'merge', path: a.ref, data: { stage: 'contact_approved' } })
  writes.push(auditEntry({ now, actor: 'owner', action: `approval.${decision}`, ref: a.ref, note }))
  return writes
}

/** The approval that covers this exact version, or null. */
export function approvalFor(state, action, ref) {
  const [collection, id] = ref.split('/')
  const doc = state[collection]?.[id]
  if (!doc) return null
  const h = hash(approvable(collection, doc))
  return all(state, 'approvals').find(a => a.action === action && a.ref === ref && a.status === 'approved' && a.hash === h) ?? null
}

/* --------------------------------------------------------------- content */

export const CONTENT_STAGES = ['idea', 'brief', 'brief_approved', 'script', 'production', 'review', 'waiting', 'approved', 'scheduled', 'published', 'measured', 'archived']
const CONTENT_NEXT = {
  idea: ['brief', 'archived'], brief: ['brief_approved', 'idea', 'archived'], brief_approved: ['script', 'archived'],
  script: ['production', 'review', 'archived'], production: ['review', 'script', 'archived'], review: ['waiting', 'script', 'archived'],
  waiting: ['script', 'archived'], approved: ['scheduled', 'published', 'script', 'archived'], scheduled: ['published', 'approved', 'archived'],
  published: ['measured'], measured: [], archived: ['idea'],
}
const CONTENT_ACTION = { brief: 'brief.write', brief_approved: 'brief.approve', script: 'script.write', production: 'asset.write', review: 'quality.check', waiting: 'approval.request', scheduled: 'post.publish', published: 'post.publish', measured: 'metrics.write', archived: 'idea.write', idea: 'idea.write' }

export function moveContent(state, { id, to, by, now, set = {}, proof }) {
  const doc = get(state, 'content', id)
  if (to === 'approved') refuse('Content becomes approved only through the owner\'s decision')
  if (!CONTENT_NEXT[doc.stage].includes(to)) refuse(`Content cannot go from ${doc.stage} to ${to}`)
  need(state, by, CONTENT_ACTION[to])
  const next = { ...doc, ...set, stage: to }
  if (to === 'brief_approved' && !next.brief?.message) refuse('There is no brief to approve')
  if (to === 'review' || to === 'waiting') {
    const problems = lintContent(next).filter(p => p.level === 'error')
    if (problems.length) refuse(`Quality check failed: ${problems.map(p => p.text).join('; ')}`)
  }
  const writes = [{ op: 'merge', path: `content/${id}`, data: { ...set, stage: to } }]
  if (to === 'waiting') {
    const after = { ...state, content: { ...state.content, [id]: next } }
    return [...writes, ...requestApproval(after, { by, action: 'post.publish', ref: `content/${id}`, summary: next.title, now })]
  }
  if (to === 'scheduled' || to === 'published') {
    const why = whyNotPublish({ ...state, content: { ...state.content, [id]: next } }, id)
    if (why) refuse(why)
    if (!proof?.id) refuse('The publishing tool must confirm with an id before this is recorded')
    writes[0].data.proof = proof
  }
  writes.push(auditEntry({ now, actor: by, action: CONTENT_ACTION[to], ref: `content/${id}`, note: `${doc.stage} to ${to}` }))
  return writes
}

/** Records a post that went out, or was scheduled, before the agency existed. The publishing tool's id is required. */
export function adoptPost(state, { id, doc, by, now }) {
  need(state, by, 'metrics.write')
  if (state.content?.[id]) refuse('This post is already recorded')
  if (!['scheduled', 'published'].includes(doc.stage) || !doc.proof?.id) refuse('Only a scheduled or published post with the tool\'s id can be recorded this way')
  return [{ op: 'set', path: `content/${id}`, data: { ...doc, adopted: true, factors: {} } }, auditEntry({ now, actor: by, action: 'post.adopt', ref: `content/${id}`, note: `${doc.proof.tool} ${doc.stage}` })]
}

/** Null when it can go out, otherwise the plain reason it cannot. */
export function whyNotPublish(state, id) {
  const doc = get(state, 'content', id)
  if (state.config?.controls?.publishing === false) return 'Publishing is switched off in the owner\'s controls'
  if (doc.blockedBy) return doc.blockedBy
  if (!approvalFor(state, 'post.publish', `content/${id}`)) return 'The owner has not approved this exact version'
  const route = all(state, 'integrations').find(i => i.publishes?.includes(doc.platform))
  if (!route) return `No connected tool can publish to ${doc.platform}`
  if (route.status !== 'connected') return `${route.name} is ${route.status}: ${route.setup}`
  return null
}

const BANNED = [
  [/our (clients|customers) (are |have been )?say/i, 'Speaks for clients. There are no confirmed, authorised client statements'],
  [/\b(guarantee[ds]?|100%|the best|number one|#1)\b/i, 'Makes a promise or superlative that cannot be proven'],
  [/مضمون|الأفضل في|رقم واحد/, 'Makes a promise or superlative that cannot be proven'],
  [/one[- ]click.{0,30}(invoice|eta)|(invoice|eta).{0,30}one[- ]click/i, 'The one-click e-invoice claim is not confirmed'],
  [/\b\d+\+? (happy )?(clients|customers|companies) (trust|use|rely)/i, 'Claims customers that are not confirmed'],
  [/case study|دراسة حالة/i, 'Case studies need a genuine, authorised customer'],
]
const SOCIAL = ['Facebook', 'Instagram', 'LinkedIn']
export const CONTACT = { email: 'info@gomatrixco.com', phone: '+201274159805' }

export function lintContent(doc) {
  const out = [], text = [doc.copy, doc.onImage, doc.hook].filter(Boolean).join('\n')
  const error = t => out.push({ level: 'error', text: t }), warn = t => out.push({ level: 'warning', text: t })
  if (!doc.copy) error('There is no finished copy')
  for (const [re, why] of BANNED) if (re.test(text)) error(why)
  if (/gold ?matrix/i.test(text) && !/in the works/i.test(text)) error('GOld Matrix is not public yet: only the approved teaser line may be used')
  if (SOCIAL.includes(doc.platform) && doc.copy) {
    if (!doc.copy.includes(CONTACT.email) || !doc.copy.includes(CONTACT.phone)) error('The contact details are missing from the end of the caption')
    if (doc.language?.startsWith('ar') && doc.copy.includes(CONTACT.phone) && !doc.copy.includes('\u200e' + CONTACT.phone)) error('The phone number needs a left-to-right mark to show correctly in Arabic')
  }
  if (doc.platform === 'Website' && /\+?20\s?1\d{2}|0?1[0125]\d{8}/.test(text)) error('The website must never show a phone number')
  if (/sample|demo screen/i.test(doc.assetNote ?? '') && !/sample|عينة|تجريبية|مثال/i.test(text)) error('Sample data must be labelled as sample')
  if (!doc.assets?.length && doc.format !== 'Text') warn('No picture or video is attached yet')
  if (!/https?:\/\//.test(doc.copy ?? '') && !doc.firstComment && doc.platform !== 'Instagram') warn('There is no link to the next step')
  return out
}

/* --------------------------------------------------------------- scoring */

export const LEAD_FACTORS = {
  industry: ['Industry fit', 20], need: ['Business need', 20], company: ['Company fit', 15], intent: ['Buying intent', 15],
  person: ['Decision-maker', 10], geography: ['Geographic fit', 10], evidence: ['Evidence quality', 10],
}

/**
 * Factors are 0 to 3 with a reason, or null when nobody knows. Rounded to 5: finer would be
 * false precision. "Strong" also needs a sign of buying intent, however well the company fits.
 */
export function scoreLead(factors) {
  let points = 0
  const reasons = [], unknown = []
  for (const [key, [label, weight]] of Object.entries(LEAD_FACTORS)) {
    const f = factors?.[key]
    if (!f || f.level == null) { unknown.push(label); continue }
    if (f.level < 0 || f.level > 3 || !f.why) refuse(`${label}: give a level from 0 to 3 and say why`)
    points += weight * f.level / 3
    reasons.push({ label, level: f.level, weight, why: f.why })
  }
  const score = Math.round(points / 5) * 5
  const blocked = (factors?.industry?.level ?? 0) === 0 ? 'Industry does not fit or is unknown'
    : (factors?.evidence?.level ?? 0) === 0 ? 'No reliable evidence yet' : null
  return { score, band: blocked ? 'Not qualified' : score >= 65 && factors.intent?.level >= 1 ? 'Strong' : score >= 45 ? 'Promising' : 'Weak', qualified: !blocked && score >= 45, blocked, reasons, unknown }
}

const IDEA = ['audience', 'hook', 'share', 'business', 'effort', 'different', 'conversion', 'trend']

/** Reach and sales are two separate scores on purpose. Priority leans on sales: revenue first. */
export function scoreIdea(factors, lift = 0) {
  for (const k of IDEA) if (!(factors?.[k] >= 0 && factors[k] <= 5)) refuse(`Score "${k}" from 0 to 5`)
  const f = factors, pct = (...pairs) => Math.round(pairs.reduce((s, [v, w]) => s + v * w, 0) / 5 * 100)
  const reach = pct([f.hook, .35], [f.share, .35], [f.trend, .15], [f.different, .15])
  const sales = pct([f.audience, .3], [f.business, .25], [f.conversion, .35], [f.different, .1])
  const bounded = Math.max(-10, Math.min(10, lift))
  return { reach, sales, lift: bounded, priority: Math.max(0, Math.round(.7 * sales + .3 * reach - 2 * f.effort + bounded)) }
}

/* ----------------------------------------------------------------- leads */

export const LEAD_STAGES = ['identified', 'researched', 'qualified', 'contact_drafted', 'contact_approved', 'contacted', 'responded', 'interested', 'meeting_proposed', 'meeting_booked', 'discovery_completed', 'proposal_sent', 'won', 'lost', 'nurture']
const LEAD_NEXT = {
  identified: ['researched'], researched: ['qualified'], qualified: ['contact_drafted', 'responded'], contact_drafted: ['qualified'],
  contact_approved: ['contacted', 'contact_drafted'], contacted: ['responded'], responded: ['interested'], interested: ['meeting_proposed', 'meeting_booked'],
  meeting_proposed: ['meeting_booked', 'interested'], meeting_booked: ['discovery_completed', 'meeting_proposed'], discovery_completed: ['proposal_sent'],
  proposal_sent: ['won'], won: [], lost: ['nurture'], nurture: ['researched', 'responded'],
}
export const leadMoves = stage => [...LEAD_NEXT[stage], ...(['won', 'lost', 'nurture'].includes(stage) ? [] : ['nurture', 'lost'])]
export const BOOKING_SOURCES = ['zoho-bookings', 'google-calendar', 'zoho-calendar']

export function moveLead(state, { id, to, by, now, set = {}, proof }) {
  const lead = get(state, 'leads', id)
  if (to === 'contact_approved') refuse('A contact becomes approved only through the owner\'s decision')
  if (!leadMoves(lead.stage).includes(to)) refuse(`A lead cannot go from ${lead.stage} to ${to}`)
  need(state, by, to === 'contacted' ? 'outreach.send' : to === 'contact_drafted' ? 'outreach.draft' : 'lead.write')
  const next = { ...lead, ...set, stage: to }
  const after = { ...state, leads: { ...state.leads, [id]: next } }
  if (to === 'researched' && !next.evidence?.length) refuse('Add the research evidence first')
  if (to === 'qualified') {
    const s = scoreLead(next.factors)
    if (!s.qualified) refuse(`Not qualified: ${s.blocked ?? `score ${s.score} is under 45`}`)
  }
  if (to === 'contact_drafted') {
    if (!next.outreach?.body) refuse('Write the message first')
    if (!next.outreach.basedOn?.length) refuse('Say which verified facts about the company the message uses')
    if (next.outreach.channel === 'Email' && !/reply|رد|unsubscribe|stop/i.test(next.outreach.body)) refuse('The email needs a simple way to say no to more messages')
  }
  if (to === 'contacted') {
    const why = whyNotContact(after, id)
    if (why) refuse(why)
    if (!proof?.id) refuse('The sending tool must confirm with a message id before this is recorded')
  }
  if (to === 'meeting_booked') {
    if (!BOOKING_SOURCES.includes(proof?.source) || !proof.id || !proof.startsAt) refuse('A meeting counts as booked only with the calendar or booking tool\'s confirmation')
  }
  if (to === 'proposal_sent' && !(proof?.id || by === 'owner')) refuse('Only the owner records a proposal, because it is a commitment')
  if (to === 'won' && by !== 'owner') refuse('Only the owner records a won deal')
  const data = { ...set, stage: to, stageAt: stamp(now) }
  if (to === 'contacted') data.sent = proof
  if (to === 'meeting_booked') data.meeting = proof
  return [{ op: 'merge', path: `leads/${id}`, data }, auditEntry({ now, actor: by, action: 'lead.move', ref: `leads/${id}`, note: `${lead.stage} to ${to}` })]
}

export function whyNotContact(state, id) {
  const lead = get(state, 'leads', id)
  if (state.config?.controls?.outreach === false) return 'Outreach is switched off by the owner'
  if (lead.doNotContact) return 'This company asked not to be contacted'
  if (!approvalFor(state, 'outreach.send', `leads/${id}`)) return 'The owner has not approved this exact message'
  return null
}

/* ------------------------------------------------------------- knowledge */

/** New information never silently replaces old. A different body becomes a flagged conflict. */
export function writeKnowledge(state, { id, doc, by, now, resolve = false }) {
  need(state, by, 'knowledge.write')
  const old = state.knowledge?.[id]
  if (old && old.body !== doc.body && !resolve) {
    return [
      { op: 'merge', path: `knowledge/${id}`, data: { conflict: { body: doc.body, source: doc.source, by, at: stamp(now) } } },
      auditEntry({ now, actor: by, action: 'knowledge.conflict', ref: `knowledge/${id}`, result: 'flagged', note: doc.source }),
    ]
  }
  if (old && resolve && by !== 'owner') refuse('Only the owner settles a conflict')
  if (doc.status === 'assumption' && by !== 'owner' && !doc.approvedBy) refuse('An assumption needs the owner\'s approval; save it as a hypothesis')
  const history = old ? [...(old.history ?? []), { body: old.body, status: old.status, source: old.source, version: old.version }] : []
  const data = { ...doc, version: (old?.version ?? 0) + 1, updatedAt: stamp(now), by, history, conflict: null }
  const problems = validate('knowledge', data)
  if (problems.length) refuse(problems.join('; '))
  return [{ op: 'set', path: `knowledge/${id}`, data }, auditEntry({ now, actor: by, action: 'knowledge.write', ref: `knowledge/${id}` })]
}

/* ------------------------------------------------------------------ cost */

export const LIMITS = { moneyPerMonth: 0, runsPerDay: 6, runsPerWorkflowPerDay: 2, retries: 2, failuresBeforeStop: 3, itemsPerRun: 10 }
export const limits = state => ({ ...LIMITS, ...(state.config?.limits ?? {}) })

/** Null when the workflow may start, otherwise the reason. */
export function whyNotRun(state, workflow, now) {
  const l = limits(state), day = stamp(now).slice(0, 10)
  if (state.config?.controls?.agency === false) return 'The whole agency is paused by the owner'
  const runs = all(state, 'runs').sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  const today = runs.filter(r => r.startedAt.startsWith(day))
  if (today.length >= l.runsPerDay) return `Daily limit reached: ${l.runsPerDay} runs`
  const mine = runs.filter(r => r.workflow === workflow)
  if (mine.filter(r => r.startedAt.startsWith(day)).length >= l.runsPerWorkflowPerDay) return `This workflow already ran ${l.runsPerWorkflowPerDay} times today`
  const last = mine.slice(0, l.failuresBeforeStop)
  if (last.length === l.failuresBeforeStop && last.every(r => r.status === 'failed' && !r.cleared)) return `Stopped after ${l.failuresBeforeStop} failures in a row, until the owner clears it`
  return null
}

export function whyNotSpend(state, amount, now) {
  const cap = limits(state).moneyPerMonth, month = stamp(now).slice(0, 7)
  const spent = all(state, 'runs').filter(r => r.startedAt.startsWith(month)).reduce((s, r) => s + (r.cost?.money ?? 0), 0)
  return amount > 0 && spent + amount > cap ? `Spending limit is ${cap} a month, ${spent} already used` : null
}

export function startRun(state, { workflow, trigger, by, now }) {
  need(state, by, 'run.write')
  const why = whyNotRun(state, workflow, now)
  if (why) refuse(why)
  const id = `${stamp(now).slice(0, 16).replace(/[:T]/g, '-')}-${workflow}`
  return [
    { op: 'set', path: `runs/${id}`, data: { workflow, trigger, by, status: 'running', startedAt: stamp(now), steps: [], cost: { money: 0, tokens: null } } },
    auditEntry({ now, actor: by, action: 'run.start', ref: `runs/${id}` }),
  ]
}

/** Try something a limited number of times, waiting longer each time. */
export async function withRetries(fn, { retries = LIMITS.retries, wait = ms => new Promise(r => setTimeout(r, ms)), base = 1000 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(attempt) } catch (e) {
      if (e instanceof Refused || attempt >= retries) throw e
      await wait(base * 2 ** attempt)
    }
  }
}

/* ------------------------------------------------------------- analytics */

const sum = xs => xs.reduce((s, x) => s + x, 0)
const known = (rows, key) => rows.map(r => r.values?.[key]).filter(v => typeof v === 'number')
/** A total only of what was measured. Null means nobody could measure it, which is not zero. */
export const total = (rows, key) => { const v = known(rows, key); return v.length ? sum(v) : null }

/** The newest reading of each post (or of "website"). A metrics document holds one source's readings of one day. */
export function latestMetrics(state) {
  const best = {}
  for (const doc of all(state, 'metrics')) for (const [content, reading] of Object.entries(doc.readings))
    if (!best[content] || doc.date > best[content].date) best[content] = { content, date: doc.date, source: doc.source, ...reading }
  return Object.values(best)
}

export function kpis(state) {
  const leads = all(state, 'leads'), rows = latestMetrics(state), web = rows.find(m => m.content === 'website')?.values ?? {}
  const reached = stage => leads.filter(l => LEAD_STAGES.indexOf(l.stage) >= LEAD_STAGES.indexOf(stage) && !['lost', 'nurture'].includes(l.stage)).length
  const inbound = leads.filter(l => l.inbound).length
  const won = leads.filter(l => l.stage === 'won')
  const revenue = won.map(l => l.value).filter(v => typeof v === 'number')
  const spend = sum(all(state, 'campaigns').map(c => c.spend ?? 0))
  const item = (label, value, note) => ({ label, value: value ?? null, note })
  const visits = web.visits ?? null
  return {
    qualified: item('Qualified companies', leads.filter(l => scoreLead(l.factors).qualified && l.stage !== 'lost').length, 'They pass the score. Most were found by us, not by them'),
    inbound: item('Inbound enquiries', inbound, 'People who contacted GO Matrix first'),
    booked: item('Calls booked', leads.filter(l => l.meeting?.id).length, 'Only confirmed by the booking tool'),
    opportunities: item('Open opportunities', leads.filter(l => ['interested', 'meeting_proposed', 'meeting_booked', 'discovery_completed', 'proposal_sent'].includes(l.stage)).length, 'From interested to proposal'),
    proposals: item('Proposals sent', reached('proposal_sent'), ''),
    won: item('Deals won', won.length, ''),
    revenue: item('Revenue won', won.length === 0 ? 0 : revenue.length === won.length ? sum(revenue) : null, won.length && revenue.length !== won.length ? 'A won deal has no value recorded' : ''),
    visits: item('Website visits', visits, visits === null ? 'No website analytics is connected' : ''),
    conversion: item('Visit to enquiry', visits ? inbound / visits : null, visits === null ? 'Needs website analytics' : ''),
    reach: item('Social reach', total(rows, 'reach'), 'Summed per post, so one person can count twice'),
    engagement: item('Reactions, comments, shares', ['reactions', 'comments', 'shares'].map(k => total(rows, k)).reduce((a, b) => a === null && b === null ? null : (a ?? 0) + (b ?? 0), null), ''),
    clicks: item('Clicks', total(rows, 'clicks'), 'Where the platform reports them'),
    spend: item('Money spent', spend, ''),
    costPerQualified: item('Cost per qualified inbound lead', inbound && spend ? spend / inbound : null, spend ? '' : 'Nothing has been spent'),
  }
}

export function campaignResults(state, id) {
  const campaign = get(state, 'campaigns', id)
  const ids = new Set(all(state, 'content').filter(c => c.campaign === id).map(c => c.id))
  const rows = latestMetrics(state).filter(m => ids.has(m.content)), leads = all(state, 'leads').filter(l => l.campaign === id && l.inbound)
  const good = leads.filter(l => scoreLead(l.factors).qualified).length
  return {
    spend: campaign.spend, reach: total(rows, 'reach'), clicks: total(rows, 'clicks'), leads: leads.length, qualified: good,
    meetings: leads.filter(l => l.meeting?.id).length, costPerLead: campaign.spend && leads.length ? campaign.spend / leads.length : null,
    costPerQualified: campaign.spend && good ? campaign.spend / good : null,
  }
}

export const utm = (url, { source, medium = 'social', campaign, content }) => {
  const u = new URL(url)
  for (const [k, v] of Object.entries({ utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content }))
    if (v) u.searchParams.set(k, String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
  return u.toString()
}

/* -------------------------------------------------------------- learning */

const rate = m => m.values?.reach > 0 ? ((m.values.reactions ?? 0) + 2 * (m.values.comments ?? 0) + 2 * (m.values.shares ?? 0) + 3 * (m.values.clicks ?? 0)) / m.values.reach : null
const median = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null }
export const MIN_POSTS = 3, MIN_REACH = 30

/** What the numbers say per platform, language, format and pillar, and how sure we can be. */
export function patterns(state) {
  const rows = latestMetrics(state).map(m => ({ ...m, doc: state.content?.[m.content] })).filter(r => r.doc && typeof r.values?.reach === 'number')
  const base = median(rows.map(r => r.values.reach))
  const out = []
  for (const key of ['platform', 'language', 'format', 'pillar']) {
    const groups = {}
    for (const r of rows) (groups[r.doc[key]] ??= []).push(r)
    for (const [value, g] of Object.entries(groups)) {
      const rates = g.filter(r => r.values.reach >= MIN_REACH).map(rate).filter(x => x !== null)
      out.push({ key, value, posts: g.length, reach: median(g.map(r => r.values.reach)), against: base, action: median(rates), confident: g.length >= MIN_POSTS && rates.length >= MIN_POSTS })
    }
  }
  return out.sort((a, b) => b.reach - a.reach)
}

/** How past results move a new idea: at most 10 points, and only 3 while the sample is small. */
export function learnedLift(state, idea) {
  const why = []
  let lift = 0
  for (const p of patterns(state)) {
    if (idea[p.key] !== p.value || !p.against || p.reach === p.against) continue
    const size = p.confident ? 4 : 1
    const dir = p.reach > p.against ? 1 : -1
    lift += dir * size
    why.push(`${p.value}: typical reach ${p.reach} against ${p.against} overall, from ${p.posts} post${p.posts === 1 ? '' : 's'}${p.confident ? '' : ' (small sample)'}`)
  }
  const cap = patterns(state).some(p => p.confident) ? 10 : 3
  return { lift: Math.max(-cap, Math.min(cap, lift)), why }
}

export function rankIdeas(state) {
  return all(state, 'content').filter(c => ['idea', 'brief', 'brief_approved'].includes(c.stage))
    .map(c => { const l = learnedLift(state, c); return { ...c, score: scoreIdea(c.factors, l.lift), learned: l.why } })
    .sort((a, b) => b.score.priority - a.score.priority)
}

/** Next steps drawn from the state itself, so every one can point at its reason. */
export function recommend(state) {
  const out = [], k = kpis(state), add = (text, why, agent) => out.push({ text, why, agent })
  const waiting = all(state, 'approvals').filter(a => a.status === 'waiting')
  if (waiting.length) add(`Decide ${waiting.length} waiting approval${waiting.length > 1 ? 's' : ''}`, 'Nothing goes out until you do', 'owner')
  if (k.visits.value === null) add('Turn on website analytics', 'Without it nobody can tell which post brings a call', 'oracle')
  if (!all(state, 'integrations').some(i => i.books && i.status === 'connected')) add('Create the free booking page', 'A call counts as booked only when a booking tool confirms it', 'convert')
  const best = patterns(state).filter(p => p.key === 'platform' && p.reach > p.against)[0]
  if (best) add(`Put the next posts on ${best.value} first`, `Typical reach ${best.reach} against ${best.against} overall, from ${best.posts} posts${best.confident ? '' : ', a small sample'}`, 'social')
  const conflicts = all(state, 'knowledge').filter(x => x.conflict)
  if (conflicts.length) add(`Settle ${conflicts.length} conflicting fact${conflicts.length > 1 ? 's' : ''}`, conflicts.map(c => c.title).join(', '), 'owner')
  if (k.inbound.value === 0 && all(state, 'content').some(c => ['published', 'measured'].includes(c.stage))) add('Give every post one clear next step', `${all(state, 'content').filter(c => ['published', 'measured'].includes(c.stage)).length} posts went out and no enquiry came in`, 'convert')
  return out
}

const merged = (old, data) => {
  const out = { ...old }
  for (const [k, v] of Object.entries(data)) out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? merged(out[k], v) : v
  return out
}

/** Apply writes to an in-memory state the way the database does: a merge goes into nested objects. */
export function applyWrites(state, writes) {
  const next = { ...state }
  for (const { op, path, data } of writes) {
    const [c, id] = path.split('/')
    next[c] = { ...next[c], [id]: op === 'set' ? data : merged(next[c]?.[id], data) }
  }
  return next
}
