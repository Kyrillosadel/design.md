#!/usr/bin/env node
/**
 * The agency's command line. It works on a private folder (AGENCY_DATA) that mirrors
 * the command center's database, checks every change against core.js, and prepares
 * the exact files to send back. It cannot approve anything by itself.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as core from './core.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const HELP = `agency.mjs <command>
  init                                    Start an empty data folder from seed/
  import <collection> <file>              Load rows saved from the database (one JSON row per line)
  check                                   Validate every record
  can <agent> <action>                    May this agent do this?
  brief <agent> [task]                    Print the agent's instructions and only the data it may read
  run <workflow> <agent> [trigger]        Start a workflow run, inside the limits
  finish <run> <done|failed> <file>       Close a run with its steps and cost
  put <agent> <action> <collection/id> <file>   Save a new or changed record
  know <agent> <id> <file>                Save knowledge, flagging conflicts
  content <agent> <id> <stage> [file]     Move content; file may hold {set, proof}
  adopt <agent> <id> <file>               Record a post that existed before the agency, with the tool's id
  lead <agent> <id> <stage> [file]        Move a lead; file may hold {set, proof}
  decide <approval> <approved|rejected> <message id> [note]   Record what the owner wrote in the thread
  whynot <content|leads> <id>             May this go out now? Prints the reason when it may not
  kpis | ideas | recommend | patterns     Read results
  outbox                                  Print the pending writes for the database
  sent <file>                             Mark the outbox as written, with the versions returned`

/** Which records each action may touch, so a permission cannot be used on something else. */
const SCOPE = {
  'research.write': 'research', 'idea.write': 'content', 'brief.write': 'content', 'script.write': 'content', 'asset.write': 'content',
  'campaign.write': 'campaigns', 'lead.write': 'leads', 'metrics.write': 'metrics', 'experiment.write': 'experiments',
  'integration.write': 'integrations', 'product.write': 'products', 'task.write': 'tasks',
}
const FIRST_STAGE = { content: 'idea', leads: 'identified' }
/** Fields that only their own command may change. */
const GUARDED = { content: ['stage', 'proof'], leads: ['stage', 'meeting', 'sent'] }

export class Store {
  constructor(dir) { this.dir = dir; this.outFile = path.join(dir, 'outbox.json'); this.verFile = path.join(dir, 'versions.json') }
  read(file, empty) { return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : empty }
  save(file, data) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 1)); fs.renameSync(file + '.tmp', file)
  }
  get state() {
    const s = {}
    for (const c of Object.keys(core.COLLECTIONS)) {
      const d = path.join(this.dir, 'db', c)
      s[c] = fs.existsSync(d) ? Object.fromEntries(fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), this.read(path.join(d, f))])) : {}
    }
    return s
  }
  file(ref) {
    if (!/^[a-z]+\/[\w-]+$/.test(ref)) throw new core.Refused(`"${ref}" is not a valid record name`)
    return path.join(this.dir, 'db', ref + '.json')
  }
  commit(writes) {
    const next = core.applyWrites(this.state, writes), problems = []
    for (const w of writes) { const [c, id] = w.path.split('/'); problems.push(...core.validate(c, next[c][id])) }
    if (problems.length) throw new core.Refused(problems.join('; '))
    const out = this.read(this.outFile, [])
    for (const w of writes) {
      const [c, id] = w.path.split('/')
      this.save(this.file(w.path), next[c][id])
      if (!out.includes(w.path)) out.push(w.path)
    }
    this.save(this.outFile, out)
    return writes.map(w => w.path)
  }
}

export function run(store, [cmd, ...a], now = Date.now()) {
  const state = store.state, json = f => JSON.parse(fs.readFileSync(f, 'utf8'))
  switch (cmd) {
    case 'init': {
      if (Object.values(state).some(c => Object.keys(c).length)) throw new core.Refused('This folder already has data')
      const seed = f => json(path.join(here, 'seed', f)), writes = []
      for (const c of ['agents', 'products', 'integrations', 'config']) for (const [id, data] of Object.entries(seed(c + '.json'))) if (id !== '_template') writes.push({ op: 'set', path: `${c}/${id}`, data })
      writes.push({ op: 'set', path: 'config/workflows', data: seed('workflows.json') }, core.auditEntry({ now, actor: 'system', action: 'agency.init', ref: 'config/workflows' }))
      return store.commit(writes)
    }
    case 'import': {
      const versions = store.read(store.verFile, {}), rows = fs.readFileSync(a[1], 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)).filter(r => r.id && r.data)
      for (const r of rows) { store.save(store.file(`${a[0]}/${r.id}`), r.data); versions[`${a[0]}/${r.id}`] = r.version }
      store.save(store.verFile, versions)
      return `${rows.length} ${a[0]} loaded`
    }
    case 'check': {
      const bad = Object.entries(state).flatMap(([c, docs]) => Object.entries(docs).flatMap(([id, d]) => core.validate(c, d).map(p => `${c}/${id}: ${p}`)))
      if (bad.length) throw new core.Refused(bad.join('\n'))
      return Object.fromEntries(Object.entries(state).map(([c, d]) => [c, Object.keys(d).length]))
    }
    case 'can': return { allowed: core.can(state, a[0], a[1]), needsOwnerApproval: core.requiresApproval(a[1]) }
    case 'brief': return core.contextFor(state, a[0], a[1])
    case 'run': return store.commit(core.startRun(state, { workflow: a[0], by: a[1], trigger: a[2] ?? 'manual', now }))
    case 'finish': {
      const r = state.runs[a[0]] ?? (() => { throw new core.Refused('No such run') })()
      const extra = a[2] ? json(a[2]) : {}
      const over = core.whyNotSpend(state, extra.cost?.money ?? 0, now)
      return store.commit([{ op: 'merge', path: `runs/${a[0]}`, data: { ...extra, status: a[1], endedAt: new Date(now).toISOString() } },
        core.auditEntry({ now, actor: r.by, action: 'run.finish', ref: `runs/${a[0]}`, result: a[1], note: over ?? extra.note ?? '' })])
    }
    case 'put': {
      const [by, action, ref, file] = a, [c, id] = ref.split('/'), data = json(file), old = state[c]?.[id]
      if (SCOPE[action] !== c) throw new core.Refused(`"${action}" cannot change ${c}`)
      if (!core.can(state, by, action)) throw new core.Refused(`${by} is not allowed to do "${action}"`)
      for (const k of GUARDED[c] ?? []) if (k in data && data[k] !== (old?.[k] ?? (k === 'stage' ? FIRST_STAGE[c] : undefined))) throw new core.Refused(`Use the "${c === 'content' ? 'content' : 'lead'}" command to change ${k}`)
      if (c === 'campaigns' && (data.spend ?? 0) > (old?.spend ?? 0)) { const why = core.whyNotSpend(state, data.spend - (old?.spend ?? 0), now); if (why) throw new core.Refused(why) }
      return store.commit([{ op: old ? 'merge' : 'set', path: ref, data: old || !FIRST_STAGE[c] ? data : { ...data, stage: FIRST_STAGE[c] } }, core.auditEntry({ now, actor: by, action, ref })])
    }
    case 'know': return store.commit(core.writeKnowledge(state, { by: a[0], id: a[1], doc: json(a[2]), now }))
    case 'content': return store.commit(core.moveContent(state, { by: a[0], id: a[1], to: a[2], now, ...(a[3] ? json(a[3]) : {}) }))
    case 'adopt': return store.commit(core.adoptPost(state, { by: a[0], id: a[1], doc: json(a[2]), now }))
    case 'lead': {
      const [by, id, to, file] = a, writes = core.moveLead(state, { by, id, to, now, ...(file ? json(file) : {}) })
      if (to !== 'contact_drafted') return store.commit(writes)
      const after = core.applyWrites(state, writes)
      return store.commit([...writes, ...core.requestApproval(after, { by, action: 'outreach.send', ref: `leads/${id}`, summary: `Message to ${after.leads[id].company}`, now })])
    }
    case 'decide': return store.commit(core.decideApproval(state, { id: a[0], decision: a[1], by: 'owner', via: 'thread', evidence: a[2] ?? '', note: a[3] ?? '', now }))
    case 'whynot': return { reason: (a[0] === 'content' ? core.whyNotPublish : core.whyNotContact)(state, a[1]) }
    case 'kpis': return core.kpis(state)
    case 'ideas': return core.rankIdeas(state).map(i => ({ id: i.id, title: i.title, ...i.score, learned: i.learned }))
    case 'recommend': return core.recommend(state)
    case 'patterns': return core.patterns(state)
    case 'outbox': {
      const v = store.read(store.verFile, {})
      return store.read(store.outFile, []).map(p => ({ op: 'set', path: p, file_path: store.file(p), ...(v[p] ? { ifVersion: v[p] } : {}) }))
    }
    case 'sent': {
      const v = store.read(store.verFile, {}), done = a[0] ? json(a[0]) : null, out = store.read(store.outFile, [])
      for (const p of done ? Object.keys(done) : out) v[p] = done?.[p] ?? (v[p] ?? 0) + 1
      store.save(store.verFile, v); store.save(store.outFile, done ? out.filter(p => !(p in done)) : [])
      return 'Outbox updated'
    }
    default: return HELP
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.env.AGENCY_DATA
  const [cmd] = process.argv.slice(2)
  if (!cmd || cmd === 'help') console.log(HELP)
  else if (!dir) { console.error('Set AGENCY_DATA to a private folder outside this public repository'); process.exit(2) }
  else if (path.resolve(dir).startsWith(path.resolve(here, '../..') + path.sep)) { console.error('AGENCY_DATA must be outside this repository, because the repository is public'); process.exit(2) }
  else try { const r = run(new Store(dir), process.argv.slice(2)); console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1)) }
  catch (e) { if (!(e instanceof core.Refused)) throw e; console.error('Refused: ' + e.message); process.exit(1) }
}
