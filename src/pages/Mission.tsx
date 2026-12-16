import { PageShell, Reveal, Eyebrow } from '../components/motion'
import { useSeo } from '../lib/seo'
import { ScrollRevealText } from '../components/fx'

const VALUES = [
  {
    title: 'Verify before we claim it',
    desc: "If a capability hasn't been checked against a real event, it doesn't appear on this site as proven — it's labeled as what it actually is.",
  },
  {
    title: 'State the gaps out loud',
    desc: "Partial coverage gets described as partial coverage. A model with no real-event validation gets described that way, not glossed over.",
  },
  {
    title: 'Accountability is a feature, not friction',
    desc: 'Every identity lookup traces to a warrant and a case. Every security test runs under written authorization and a defined scope. Those constraints are deliberate, not limitations we\'re working around.',
  },
]

export function Mission() {
  useSeo(
    'Mission — KrystallX Shield',
    'An AI-driven intelligence, security and cybersecurity consultancy built for institutions that have to answer for what they claim. Verify before we claim it, state the gaps out loud, and treat accountability as a feature.',
  )
  return (
    <PageShell>
      <section className="border-b border-steel relative overflow-hidden">
        <div className="absolute inset-0 grid-overlay pointer-events-none" />
        <div className="max-w-[1240px] mx-auto px-7 py-24 md:py-28 relative">
          <Reveal>
            <Eyebrow>Mission</Eyebrow>
            <h1 className="font-display font-bold text-[clamp(32px,5.5vw,54px)] leading-[1.04] max-w-3xl mb-6 text-balance">
              Built for institutions that have to answer for what they claim.
            </h1>
            <p className="text-ink-dim text-[16px] md:text-[17px] max-w-2xl leading-relaxed">
              KrystallX Shield is an AI-driven intelligence, security and cybersecurity consultancy. We exist because the institutions protecting Nigeria and West Africa need intelligence they can act on, security they can command, and systems they can trust — and they need to be able to defend all of it afterward, to a court, to a legislature, to the public. That's a different bar than "looks impressive in a demo."
            </p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1240px] mx-auto px-7 py-24">
        <Reveal>
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-3">How we operate</div>
          <ScrollRevealText className="font-display font-bold text-[30px] mb-14 max-w-2xl text-balance" text="Three rules that hold across all three practices." />
        </Reveal>
        <div className="grid md:grid-cols-3 gap-px bg-steel border border-steel">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08} className="bg-elevated p-8">
              <div className="font-mono text-[24px] text-amber mb-4 tabular-nums">{String(i + 1).padStart(2, '0')}</div>
              <h3 className="font-display font-semibold text-[19px] mb-3 text-ink">{v.title}</h3>
              <p className="text-[13.5px] text-ink-dim leading-relaxed">{v.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-steel">
        <div className="max-w-[1240px] mx-auto px-7 py-24">
          <div className="grid md:grid-cols-2 gap-16">
            <Reveal>
              <h2 className="font-display font-bold text-[26px] mb-4 text-balance">Where we sit</h2>
              <p className="text-ink-dim text-[14.5px] leading-relaxed">
                Nigerian-built, Nigerian-focused, expanding across West Africa. One firm, three practices: AI intelligence from satellite and open sources, physical and threat security, and offensive-and-defensive cybersecurity. AI runs through all three — it lets a small expert team watch more, test more, and verify more than a large one working by hand. We are not a foreign vendor parachuting in a generic platform; we built this against real events, and real systems, on this ground.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-display font-bold text-[26px] mb-4 text-balance">Who this is for</h2>
              <p className="text-ink-dim text-[14.5px] leading-relaxed">
                State emergency management agencies, environmental regulators, maritime and border security, and state police or security outfits operating under proper legal authority — and government agencies, financial institutions and enterprises that need their systems tested and defended. We work through qualified relationships, not self-serve signup.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </PageShell>
  )
}
