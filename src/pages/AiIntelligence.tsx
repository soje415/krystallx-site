import { Link } from 'react-router-dom'
import { PageShell, Reveal, Eyebrow, StatCounter } from '../components/motion'
import { useSeo } from '../lib/seo'

const SUB = [
  {
    to: '/environmental-intelligence',
    color: 'var(--color-cyan)',
    barClass: 'bg-cyan',
    title: 'Environmental Intelligence',
    desc: 'Flood, dam, mining, oil-slick, methane, and carbon-MRV monitoring — satellite-driven, verified against real events.',
    proof: 'Numan flood flagged +4 days before the official warning',
  },
  {
    to: '/maritime-domain-awareness',
    color: 'var(--color-cyan)',
    barClass: 'bg-cyan',
    title: 'Maritime Domain Awareness',
    desc: 'Vessel tracking, dark-vessel and illegal-bunkering detection, flare and methane watch, and SAR — day or night, clear skies or cloud cover.',
  },
  {
    to: '/land-threat-intelligence',
    color: 'var(--color-amber)',
    barClass: 'bg-amber',
    title: 'Land & Threat Intelligence',
    desc: 'ISR sweep pipeline, holdsite and mining-camp detection, national threat mapping, and orbital tracking.',
  },
]

export function AiIntelligence() {
  useSeo(
    'AI Intelligence — KrystallX Shield',
    'AI-driven geospatial and OSINT intelligence for Nigeria and West Africa: environmental, maritime, and land & threat monitoring, fused from satellite and open sources and verified against real events.',
  )
  return (
    <PageShell>
      <section className="border-b border-steel relative overflow-hidden">
        <div className="absolute inset-0 grid-overlay pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-1" style={{ background: 'var(--color-cyan)' }} />
        <div className="max-w-[1240px] mx-auto px-7 py-24 md:py-28 relative">
          <Reveal>
            <Eyebrow color="var(--color-cyan)">Practice · AI Intelligence</Eyebrow>
            <h1 className="font-display font-bold text-[clamp(32px,5.5vw,54px)] leading-[1.04] max-w-4xl mb-6 text-ink text-balance">
              We see what's happening on the ground — <em className="text-cyan not-italic">and the water</em> — from orbit.
            </h1>
            <p className="text-ink-dim text-[16px] md:text-[17px] max-w-2xl leading-relaxed mb-10">
              Our intelligence practice fuses satellite imagery and open-source signals into decisions, using AI to
              watch far more area, far more often, than any analyst team could by hand. Every claim we publish is
              verified against a real, dated event — detection at machine scale, judgement by a human analyst.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-10 md:gap-14 pt-8 border-t border-steel">
              <StatCounter value={10} label="Dams monitored" />
              <StatCounter value={4} suffix="D" label="Numan lead time" />
              <StatCounter value={24} suffix="/7" label="Sweep cadence" />
            </div>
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
                {s.proof && <p className="text-[12px] font-mono text-green mb-5">{s.proof}</p>}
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
            <h2 className="font-display font-semibold text-[24px] text-ink">See this on your own AOI.</h2>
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
