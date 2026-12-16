// Interaction effects: magnetic button, cursor spotlight, scroll reveal,
// liquid distortion and 3D
// parallax / tilt. Everything here is pointer-driven decoration, so all of it
// switches off for prefers-reduced-motion and for touch / coarse pointers —
// those users get the plain, static version of the same element.
import {
  createContext, useContext, useEffect, useRef, useState,
  type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import {
  motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
  type MotionValue,
} from 'framer-motion'

/** True only for a fine, hover-capable pointer with motion allowed. */
export function useFx() {
  const reduced = useReducedMotion()
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    setFine(mq.matches)
    const on = () => setFine(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return fine && !reduced
}

/* ------------------------------------------------------------------ */
/* MAGNETIC BUTTON                                                     */
/* ------------------------------------------------------------------ */

const BTN_SIZE = {
  md: 'text-[12px] px-7 py-4',
  lg: 'text-[12px] px-8 py-4',
  sm: 'text-[11px] px-6 py-3.5',
}

/**
 * A primary CTA that is pulled toward the pointer. The pull starts a little
 * outside the button (an invisible capture margin), and the label travels
 * further than the button body, which reads as depth.
 */
export function MagneticButton({
  to, children, size = 'md', className = '', strength = 0.22,
}: { to: string; children: ReactNode; size?: keyof typeof BTN_SIZE; className?: string; strength?: number }) {
  const fx = useFx()
  const ref = useRef<HTMLSpanElement>(null)
  const spring = { stiffness: 170, damping: 14, mass: 0.35 }
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const lx = useSpring(0, spring)
  const ly = useSpring(0, spring)
  const cls = `relative inline-flex items-center gap-2 font-mono tracking-wider uppercase bg-amber text-void hover:bg-amber-glow transition-colors ${BTN_SIZE[size]} ${className}`

  if (!fx) return <Link to={to} className={cls}>{children}</Link>

  const reset = () => { x.set(0); y.set(0); lx.set(0); ly.set(0) }
  return (
    <span
      ref={ref}
      className="inline-block p-5 -m-5"
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        x.set(dx * strength)
        y.set(dy * strength)
        lx.set(dx * strength * 0.45)
        ly.set(dy * strength * 0.45)
      }}
      onPointerLeave={reset}
    >
      <motion.span className="inline-block" style={{ x, y }}>
        <Link to={to} className={cls} onBlur={reset}>
          <motion.span className="inline-flex items-center gap-2" style={{ x: lx, y: ly }}>
            {children}
          </motion.span>
        </Link>
      </motion.span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* CURSOR SPOTLIGHT                                                    */
/* ------------------------------------------------------------------ */

/** A soft light that follows the pointer across the whole page. Render once. */
export function CursorSpotlight() {
  const fx = useFx()
  const x = useSpring(-1000, { stiffness: 400, damping: 40, mass: 0.4 })
  const y = useSpring(-1000, { stiffness: 400, damping: 40, mass: 0.4 })
  const opacity = useSpring(0, { stiffness: 120, damping: 20 })
  const bg = useMotionTemplate`radial-gradient(560px circle at ${x}px ${y}px, rgba(43,169,224,0.085), rgba(245,166,35,0.025) 35%, transparent 62%)`

  useEffect(() => {
    if (!fx) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      opacity.set(1)
    }
    const hide = () => opacity.set(0)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', hide)
    }
  }, [fx, x, y, opacity])

  if (!fx) return null
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
      style={{ background: bg, opacity, mixBlendMode: 'screen' }}
    />
  )
}

/* ------------------------------------------------------------------ */
/* SCROLL REVEAL                                                       */
/* ------------------------------------------------------------------ */

function RevealWord({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n
  const end = Math.min(1, start + 1.6 / n)
  const opacity = useTransform(progress, [start, end], [0.14, 1])
  const y = useTransform(progress, [start, end], [6, 0])
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {word}
    </motion.span>
  )
}

/**
 * A heading whose words light up in sequence as it scrolls into view, scrubbed
 * to scroll position (scroll back and they dim again). Reduced motion gets the
 * plain heading. Not pointer-based, so touch devices get it too.
 */
export function ScrollRevealText({
  text, as = 'h2', className = '',
}: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string }) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'start 0.45'] })
  const Tag = as
  if (reduced) return <Tag ref={ref as never} className={className}>{text}</Tag>
  const words = text.split(' ')
  return (
    <Tag ref={ref as never} className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <RevealWord word={w} i={i} n={words.length} progress={scrollYProgress} />
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}

/* ------------------------------------------------------------------ */
/* LIQUID DISTORTION                                                   */
/* ------------------------------------------------------------------ */

/**
 * Turns pointer movement over an element into a liquid ripple on a target
 * (usually an image). Energy builds with pointer speed and bleeds off, so the
 * surface settles back to a perfectly still, undistorted image. The filter is
 * only attached while there is energy — an idle image costs nothing.
 */
export function useLiquid(id: string, maxScale = 32) {
  const fx = useFx()
  const targetRef = useRef<HTMLElement | null>(null)
  const turbRef = useRef<SVGFETurbulenceElement | null>(null)
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null)
  const energy = useRef(0)
  const last = useRef<{ x: number; y: number; t: number } | null>(null)
  const raf = useRef(0)
  const phase = useRef(Math.random() * 10)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const tick = () => {
    energy.current *= 0.945
    phase.current += 0.012
    const p = phase.current
    const s = energy.current
    turbRef.current?.setAttribute(
      'baseFrequency',
      `${(0.006 + 0.0025 * Math.sin(p)).toFixed(5)} ${(0.018 + 0.006 * Math.cos(p * 1.3)).toFixed(5)}`,
    )
    dispRef.current?.setAttribute('scale', s.toFixed(2))
    if (targetRef.current) targetRef.current.style.filter = s > 0.35 ? `url(#${id})` : 'none'
    if (s > 0.35) raf.current = requestAnimationFrame(tick)
    else raf.current = 0
  }

  const onPointerMove = (e: RPointerEvent) => {
    if (!fx) return
    const now = performance.now()
    const l = last.current
    last.current = { x: e.clientX, y: e.clientY, t: now }
    if (!l) return
    const dt = Math.max(8, now - l.t)
    const speed = Math.hypot(e.clientX - l.x, e.clientY - l.y) / dt // px per ms
    energy.current = Math.min(maxScale, energy.current + speed * 7)
    if (!raf.current) raf.current = requestAnimationFrame(tick)
  }

  const filter = fx ? (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }}>
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.006 0.018" numOctaves={2} seed={7} result="noise" />
        <feDisplacementMap ref={dispRef} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  ) : null

  return {
    filter,
    targetRef,
    bind: { onPointerMove, onPointerLeave: () => { last.current = null } },
  }
}

/* ------------------------------------------------------------------ */
/* 3D PARALLAX                                                         */
/* ------------------------------------------------------------------ */

const ParallaxCtx = createContext<{ x: MotionValue<number>; y: MotionValue<number> } | null>(null)

/** A section whose children can sit at different depths relative to the pointer. */
export function ParallaxScene({ children, className = '' }: { children: ReactNode; className?: string }) {
  const fx = useFx()
  const x = useSpring(0, { stiffness: 60, damping: 18, mass: 0.8 })
  const y = useSpring(0, { stiffness: 60, damping: 18, mass: 0.8 })
  return (
    <section
      className={className}
      onPointerMove={fx ? (e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set(((e.clientX - r.left) / r.width) * 2 - 1)
        y.set(((e.clientY - r.top) / r.height) * 2 - 1)
      } : undefined}
      onPointerLeave={fx ? () => { x.set(0); y.set(0) } : undefined}
    >
      <ParallaxCtx.Provider value={{ x, y }}>{children}</ParallaxCtx.Provider>
    </section>
  )
}

/**
 * depth: how far the layer travels with the pointer (negative = against it,
 * i.e. further back). tilt: max rotation in degrees, for layers that should
 * turn toward the viewer like a physical object.
 */
export function ParallaxLayer({
  depth = 1, tilt = 0, className = '', style, children,
}: { depth?: number; tilt?: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const ctx = useContext(ParallaxCtx)
  const zero = useMotionValue(0)
  const mx = ctx?.x ?? zero
  const my = ctx?.y ?? zero
  const tx = useTransform(mx, (v) => v * depth * 16)
  const ty = useTransform(my, (v) => v * depth * 12)
  const ry = useTransform(mx, (v) => v * tilt)
  const rx = useTransform(my, (v) => -v * tilt)
  return (
    <motion.div
      className={className}
      style={{ ...style, x: tx, y: ty, rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
    >
      {children}
    </motion.div>
  )
}

/** Moves its children slower than the page as it scrolls out of view. */
export function ScrollDrift({ children, distance = 90, className = '' }: { children: ReactNode; distance?: number; className?: string }) {
  const fx = useFx()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, fx ? distance : 0])
  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  )
}

/** A card that tilts toward the pointer in 3D, with a light glare that follows it. */
export function TiltCard({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const fx = useFx()
  const rx = useSpring(0, { stiffness: 220, damping: 20 })
  const ry = useSpring(0, { stiffness: 220, damping: 20 })
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 25 })
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.11), transparent 58%)`
  const [hover, setHover] = useState(false)

  if (!fx) return <div className={`h-full ${className}`}>{children}</div>

  return (
    <motion.div
      className={`relative h-full ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000, zIndex: hover ? 2 : 1 }}
      animate={{ scale: hover ? 1.02 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      onPointerEnter={() => { setHover(true); glareOpacity.set(1) }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        ry.set((px - 0.5) * 2 * max)
        rx.set(-(py - 0.5) * 2 * max)
        gx.set(px * 100)
        gy.set(py * 100)
      }}
      onPointerLeave={() => { setHover(false); rx.set(0); ry.set(0); glareOpacity.set(0) }}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ background: glare, opacity: glareOpacity }}
      />
    </motion.div>
  )
}
