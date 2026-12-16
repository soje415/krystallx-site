import { Link } from 'react-router-dom'
import { PageShell, Reveal, Eyebrow } from '../components/motion'
import { useSeo } from '../lib/seo'

const SUB = [
  {
    to: '/state-police-deployment',
    color: 'var(--color-red)',
    barClass: 'bg-red',
    title: 'State Police C4ISR',
    desc: 'Command, control, communications, computers, and ISR for states standing up their own policing — one live picture, delivered in tiers, starting with one that needs no change to existing infrastructure.',
  },
  {
    to: '/land-threat-intelligence',
    color: 'var(--color-amber)',
    barClass: 'bg-amber',
    title: 'Threat & ISR Intelligence',
    desc: 'Holdsite and camp detection, LGA-level national threat mapping, and satellite-tasked reconnaissance — turning raw intelligence into a command picture units can act on.',
  },
  {
    to: '/security-identity',
    color: 'var(--color-red)',
    barClass: 'bg-red',
    title: 'Security & Identity',
    desc: 'Warrant-gated identity verification and signals intelligence for authorized law enforcement, built around judicial accountability first — under a full, immutable audit trail.',
  },
]

export function SecurityPractice() {
  useSeo(
    'Security — KrystallX Shield',
    'Physical and threat security for Nigeria and West Africa: state-police C4ISR, threat and ISR intelligence, and warrant-gated identity and signals capability under full judicial accountability.',
  )
  return (
    <PageShell>
      <section className="border-b border-steel relative overflow-hidden">
        <div className="absolute inset-0 grid-overlay pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-1" style={{ background: 'var(--color-red)' }} />
        <div className="max-w-[1240px] mx-auto px-7 py-24 md:py-28 relative">
          <Reveal>
            <Eyebrow color="var(--color-red)">Practice · Security</Eyebrow>
            <h1 className="font-display font-bold text-[clamp(32px,5.5vw,54px)] leading-[1.04] max-w-4xl mb-6 text-ink text-balance">
              Intelligence is only useful if someone can <em className="text-red not-italic">act on it</em>.
            </h1>
            <p className="text-ink-dim text-[16px] md:text-[17px] max-w-2xl leading-relaxed mb-10">
              Our security practice turns intelligence into command. We build the picture a force needs to make
              decisions — threat mapping, ISR, and C4ISR for state policing — and we hold the sensitive capability
              behind judicial accountability, structurally, not by convention.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1240px] mx-auto px-7 py-20">
        <Reveal>
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-10">Capability areas</div>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-px bg-steel border border-steel">
          {SUB.map((s, i) => (
            <Reveal key={s.to} delay={i * 0.07}>
              <Link to={s.to} className="group block bg-elevated hover:bg-hover transition-colors p-8 h-full relative overflow-hidden">
                <div className={`absolute top-0 left-0 h-1 w-full ${s.barClass}`} />
                <h3 className="font-display font-semibold text-[21px] mb-3 text-ink group-hover:text-amber transition-colors">{s.title}</h3>
                <p className="text-[13.5px] text-ink-dim leading-relaxed mb-5 max-w-md">{s.desc}</p>
                <span className="font-mono text-[11px] tracking-wide uppercase text-ink-faint group-hover:text-ink transition-colors inline-flex items-center gap-1.5">
                  Explore <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-steel">
        <div className="max-w-[1240px] mx-auto px-7 py-16 flex flex-col sm:flex-row items-center justify-between gap-6">
          <Reveal>
            <h2 className="font-display font-semibold text-[24px] text-ink">Stand up your command picture.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              to="/request-briefing"
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider uppercase bg-amber text-void px-6 py-3.5 hover:bg-amber-glow transition-colors"
            >
              Request a Briefing →
            </Link>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
