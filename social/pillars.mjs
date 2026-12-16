/**
 * Content model: every post is a CONTENT TYPE (what kind of post) crossed with
 * a PRACTICE (which part of the firm it speaks for).
 *
 * Since the 2026-12-16 repositioning the firm is an AI-driven intelligence,
 * security and cybersecurity consultancy with three equal practices. The
 * content types are unchanged; the practice is a second axis so the feed
 * covers all three instead of only the geospatial work.
 *
 * visual is CARD everywhere for now: the card renderer is free, instant and
 * perfectly on-brand, and it needs no third-party account.
 *
 * Tiers map to the autonomy decision: AUTO publishes unattended, APPROVE waits
 * for a Telegram tap, DRAFT never publishes without an edit. Assigned per
 * content type rather than per post so autonomy is a property of the content
 * type, not something the model can talk itself into. A practice can only make
 * a tier STRICTER (see minTier), never looser.
 */

export const PILLARS = {
  EXPLAINER: {
    id: 'EXPLAINER',
    tier: 'AUTO',
    visual: 'CARD',
    brief:
      'Teach one concrete thing about how this kind of work actually works. No product pitch. The reader should finish slightly better informed even if they never buy anything.',
  },
  CAPABILITY: {
    id: 'CAPABILITY',
    tier: 'APPROVE',
    visual: 'CARD',
    brief:
      'Explain one capability and, crucially, its honest limits. The limit is the credibility. Never imply more coverage, certainty or autonomy than the truth.',
  },
  CONTEXT: {
    id: 'CONTEXT',
    tier: 'APPROVE',
    visual: 'CARD',
    brief:
      'Nigeria and West Africa context for this practice. Use only widely-published public knowledge. No claim about what we detected, tested or found.',
  },
  MISSION: {
    id: 'MISSION',
    tier: 'AUTO',
    visual: 'CARD',
    brief:
      'Why the firm works the way it does — evidence over assertion, honest limits, accountability (warrants for sensitive capability, written authorisation for every security test). Position, do not boast.',
  },
  PROOF: {
    id: 'PROOF',
    tier: 'DRAFT',
    visual: 'CARD',
    brief:
      'The Numan 2022 hindcast: flagged four days before the official warning, with the 2021 control year correctly quiet. This is the ONLY claim with a reconstructed dated record, in any practice. Never invent a second one.',
  },
  ACTIVITY: {
    id: 'ACTIVITY',
    tier: 'DRAFT',
    visual: 'CARD',
    brief:
      'Heavily abstracted operating tempo only — scale of work, never a specific detection, engagement, location, client, or date. If it could identify where or for whom, it does not ship.',
  },
}

export const PRACTICES = {
  AI_INTELLIGENCE: {
    id: 'AI_INTELLIGENCE',
    code: 'ai',
    name: 'AI Intelligence',
    brief:
      'Satellite and open-source intelligence, fused by AI and verified against real events: flood and dam early warning, maritime awareness, pipeline and mineral monitoring, national threat mapping. Topics: why radar sees through cloud, revisit cadence vs resolution, false-positive cost, what AI does well at scale (triage, change detection) and where a human analyst must decide.',
  },
  SECURITY: {
    id: 'SECURITY',
    code: 'sec',
    name: 'Security',
    brief:
      'Physical and threat security: turning intelligence into a command picture, and C4ISR for states standing up their own policing — command and control, alerting into channels units already use, running on infrastructure a state already has. Talk about decision cycles, dispatch, shared situational awareness and accountability. Never touch identity verification, signals intelligence or interception — that capability is never discussed publicly.',
  },
  CYBERSECURITY: {
    id: 'CYBERSECURITY',
    code: 'cyber',
    name: 'Cybersecurity',
    // New practice, highest misstep cost (an implied breach or a named victim
    // is a legal problem, not a tone problem): nothing auto-publishes until
    // the founder has seen enough output to trust it. Loosen deliberately.
    minTier: 'APPROVE',
    brief:
      'Offensive and defensive cybersecurity for government and enterprise: authorised penetration testing and red-teaming, phishing and social-engineering simulation, vulnerability and attack-surface management, application/API and cloud security, AI-assisted triage. Speak to defenders — CISOs, IT leads, risk owners. Teach at the level of principle and practice (why exposed admin panels matter, why patch prioritisation beats patch volume, why phishing drills need consent and follow-up). Never give exploit steps, payloads or tool commands, never describe a weakness in a named organisation, and never claim or imply an engagement, finding or client.',
  },
  FIRM: {
    id: 'FIRM',
    code: 'firm',
    name: 'The firm',
    brief:
      'The whole firm: one AI-driven consultancy with three practices — AI intelligence, security and cybersecurity — held to one standard: every claim traces to a real, running system.',
  },
}

/**
 * Mon–Sun. Each practice gets two slots a week and the firm one; explainers
 * carry the most weight because they are safe and inexhaustible.
 */
export const WEEKLY_ROTATION = [
  ['EXPLAINER', 'AI_INTELLIGENCE'],
  ['CAPABILITY', 'CYBERSECURITY'],
  ['CONTEXT', 'SECURITY'],
  ['EXPLAINER', 'CYBERSECURITY'],
  ['MISSION', 'FIRM'],
  ['CAPABILITY', 'SECURITY'],
  ['ACTIVITY', 'AI_INTELLIGENCE'],
]

/** Which practice a content type falls back to when only the type is forced. */
const DEFAULT_PRACTICE = {
  EXPLAINER: 'AI_INTELLIGENCE',
  CAPABILITY: 'AI_INTELLIGENCE',
  CONTEXT: 'AI_INTELLIGENCE',
  MISSION: 'FIRM',
  PROOF: 'AI_INTELLIGENCE', // the only proof point is geospatial
  ACTIVITY: 'AI_INTELLIGENCE',
}

export function slotForDate(date = new Date()) {
  // getUTCDay(): 0=Sun. Shift so Monday is index 0.
  const [type, practice] = WEEKLY_ROTATION[(date.getUTCDay() + 6) % 7]
  return { pillar: PILLARS[type], practice: PRACTICES[practice] }
}

/**
 * Resolve a forced slot. Either part may be omitted; the missing part comes
 * from the date's rotation (practice) or the type's default practice.
 * PROOF is pinned to AI Intelligence: there is no proof point in any other
 * practice, and letting the model write one for cyber would be inventing it.
 */
export function resolveSlot({ pillar, practice, date = new Date() }) {
  const dated = slotForDate(date)
  const p = pillar ? PILLARS[pillar.toUpperCase()] : dated.pillar
  if (!p) throw new Error(`unknown pillar: ${pillar}`)
  let prKey = practice
    ? practice.toUpperCase()
    : pillar ? DEFAULT_PRACTICE[p.id] : dated.practice.id
  if (prKey === 'CYBER') prKey = 'CYBERSECURITY'
  if (prKey === 'AI') prKey = 'AI_INTELLIGENCE'
  if (prKey === 'SEC') prKey = 'SECURITY'
  if (p.id === 'PROOF') prKey = 'AI_INTELLIGENCE'
  const pr = PRACTICES[prKey]
  if (!pr) throw new Error(`unknown practice: ${practice}`)
  return { pillar: p, practice: pr }
}

/** Kept for callers that only want the content type. */
export function pillarForDate(date = new Date()) {
  return slotForDate(date).pillar
}

const TIER_RANK = { AUTO: 0, APPROVE: 1, DRAFT: 2 }

/** The stricter of the content type's tier and the practice's floor. */
export function tierFor(pillar, practice) {
  const floor = practice?.minTier
  if (!floor) return pillar.tier
  return TIER_RANK[floor] > TIER_RANK[pillar.tier] ? floor : pillar.tier
}
