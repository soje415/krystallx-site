// Interaction effects: the venom (goo) button, liquid distortion and 3D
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

/** Shared SVG filter definitions. Render once, near the app root. */
export function FxDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }}>
      <defs>
        {/* Goo: blur everything together, then snap alpha back to a hard edge.
            Shapes that overlap in the blur fuse into one liquid body. */}
        <filter id="venom-goo" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
          />
        </filter>
      </defs>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* VENOM BUTTON                                                        */
/* ------------------------------------------------------------------ */

// Each blob trails the pointer with its own spring, so together they read as a
// tendril reaching for the cursor. k > 1 pushes past the edge (the bulge);
// negative k is the counter-swell on the far side.
const BLOBS = [
  { r: 21, k: 1.22, stiffness: 300, damping: 20 },
  { r: 17, k: 1.0, stiffness: 210, damping: 17 },
  { r: 14, k: 0.78, stiffness: 150, damping: 15 },
  { r: 11, k: 0.55, stiffness: 105, damping: 13 },
  { r: 13, k: -0.32, stiffness: 80, damping: 12 },
]

function VenomBlob({
  px, py, active, r, k, stiffness, damping, drip = false,
}: {
  px: MotionValue<number>; py: MotionValue<number>; active: MotionValue<number>
  r: number; k: number; stiffness: number; damping: number; drip?: boolean
}) {
  const x = useSpring(0, { stiffness, damping })
  const y = useSpring(0, { stiffness, damping })
  useEffect(() => {
    const update = () => {
      const on = active.get() > 0
      if (drip) {
        // The drip ignores vertical pointer travel and just sags out of the
        // underside, sliding along with the cursor.
        x.set(on ? px.get() * 0.35 : 0)
        y.set(on ? 26 : 0)
      } else {
        x.set(on ? px.get() * k : 0)
        y.set(on ? py.get() * k : 0)
      }
    }
    const a = px.on('change', update)
    const b = py.on('change', update)
    const c = active.on('change', update)
    return () => { a(); b(); c() }
  }, [px, py, active, x, y, k, drip])
  return (
    <motion.span
      className="absolute left-1/2 top-1/2 rounded-full bg-amber"
      style={{ width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, x, y }}
    />
  )
}

const VENOM_SIZE = {
  md: 'text-[12px] px-7 py-4',
  lg: 'text-[12px] px-8 py-4',
  sm: 'text-[11px] px-6 py-3.5',
}

export function VenomButton({
  to, children, size = 'md', className = '',
}: { to: string; children: ReactNode; size?: keyof typeof VENOM_SIZE; className?: string }) {
  const fx = useFx()
  const ref = useRef<HTMLAnchorElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const active = useMotionValue(0)
  const base = `relative isolate inline-flex items-center gap-2 font-mono tracking-wider uppercase text-void ${VENOM_SIZE[size]} ${className}`

  if (!fx) {
    return (
      <Link to={to} className={`${base} bg-amber hover:bg-amber-glow transition-colors`}>
        {children}
      </Link>
    )
  }

  const move = (e: RPointerEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    px.set(e.clientX - (rect.left + rect.width / 2))
    py.set(e.clientY - (rect.top + rect.height / 2))
    active.set(1)
  }

  return (
    <Link
      ref={ref}
      to={to}
      className={base}
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={() => { active.set(0); px.set(0); py.set(0) }}
      onBlur={() => active.set(0)}
    >
      {/* The liquid layer is oversized so tendrils can leave the button's box
          without being clipped by the filter region. */}
      <span
        aria-hidden="true"
        className="absolute pointer-events-none -z-10"
        style={{ inset: '-44px -56px', filter: 'url(#venom-goo)' }}
      >
        <span className="absolute bg-amber" style={{ inset: '44px 56px' }} />
        {BLOBS.map((b, i) => (
          <VenomBlob key={i} px={px} py={py} active={active} {...b} />
        ))}
        <VenomBlob px={px} py={py} active={active} r={9} k={0} stiffness={40} damping={9} drip />
      </span>
      <span className="relative">{children}</span>
    </Link>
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
