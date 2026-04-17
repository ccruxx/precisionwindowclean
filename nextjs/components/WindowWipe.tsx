'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useScroll, useTransform, motion, type MotionValue } from 'framer-motion'
import Link from 'next/link'

/* ──────────────────────────────────────────────────────────────────
   Constants
────────────────────────────────────────────────────────────────── */
const FRAME_COUNT = 102
const NATIVE_W    = 800   // source image width  (px)
const NATIVE_H    = 496   // source image height (px)
const BG          = '#0A0A0A'

const pad = (n: number) => String(n).padStart(3, '0')
const frameUrl = (n: number) => `/frames/frame_${pad(n)}.jpg`

/* ──────────────────────────────────────────────────────────────────
   Overlay definitions
   start → peak → end are scrollYProgress (0–1) values.
   end > 1 means "stay visible through the end of the scroll."
────────────────────────────────────────────────────────────────── */
interface OverlayDef {
  text:   string
  align:  'left' | 'center' | 'right'
  start:  number
  peak:   number
  end:    number
  cta?:   boolean
}

const OVERLAYS: OverlayDef[] = [
  {
    text:  "Oklahoma's Premier\nWindow Cleaning",
    align: 'center',
    start: 0,
    peak:  0.04,
    end:   0.22,
  },
  {
    text:  'Streak-free results.\nGuaranteed.',
    align: 'left',
    start: 0.24,
    peak:  0.30,
    end:   0.48,
  },
  {
    text:  'Windows.\nGutters.\nPressure Washing.',
    align: 'right',
    start: 0.52,
    peak:  0.60,
    end:   0.78,
  },
  {
    text:  'Get your free\nestimate today.',
    align: 'center',
    start: 0.82,
    peak:  0.90,
    end:   1.05, // > 1 → stays visible at scroll end
    cta:   true,
  },
]

/* ──────────────────────────────────────────────────────────────────
   Overlay — individual text panel
   Hooks are always called (no conditional hook usage).
────────────────────────────────────────────────────────────────── */
function Overlay({
  text, align, start, peak, end, cta, progress,
}: OverlayDef & { progress: MotionValue<number> }) {
  // Clamp end to 1 for the input range; use 1 as final opacity when end > 1
  const clampedEnd    = Math.min(end, 1)
  const holdEnd       = Math.max(peak + 0.02, clampedEnd - 0.07)
  const finalOpacity  = end > 1 ? 1 : 0

  const opacity = useTransform(
    progress,
    [start, peak, holdEnd, clampedEnd],
    [0,     1,    1,       finalOpacity],
  )
  const y = useTransform(progress, [start, peak], [18, 0])

  const containerCls = {
    left:   'justify-start  pl-6 sm:pl-14 lg:pl-24',
    right:  'justify-end    pr-6 sm:pr-14 lg:pr-24',
    center: 'justify-center px-6',
  }[align]

  const textCls = {
    left:   'text-left',
    right:  'text-right',
    center: 'text-center',
  }[align]

  // Split on literal \n for multi-line strings
  const lines = text.split('\n')

  return (
    <motion.div
      style={{ opacity, y }}
      className={`absolute inset-0 flex items-center pointer-events-none ${containerCls}`}
    >
      <div className={`max-w-lg ${textCls}`}>
        <p className="font-heading font-bold leading-[1.1] tracking-tight drop-shadow-2xl
                      text-white/90 text-[clamp(2rem,5.5vw,3.75rem)]">
          {lines.map((line, i) => (
            <span key={i} className="block">{line}</span>
          ))}
        </p>

        {/* CTA — pointer-events re-enabled only for the button */}
        {cta && (
          <div className="mt-8 pointer-events-auto">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-teal text-white font-body font-semibold
                         px-8 py-4 rounded-lg text-base sm:text-lg tracking-wide shadow-lg
                         hover:bg-teal/90 active:scale-[0.97] transition-all duration-200"
            >
              Get a Free Estimate
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  )
}

/* ──────────────────────────────────────────────────────────────────
   Loading overlay
────────────────────────────────────────────────────────────────── */
function LoadingOverlay({ progress }: { progress: number }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0A0A0A]">
      {/* Ring spinner */}
      <div className="relative w-14 h-14 mb-6" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent
                        border-t-teal animate-spin" />
      </div>

      {/* Progress bar */}
      <div
        className="w-44 h-px bg-white/10 rounded-full overflow-hidden mb-3"
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Loading animation frames"
      >
        <div
          className="h-full bg-teal transition-all duration-200 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <p className="text-white/30 text-[11px] tracking-[0.25em] uppercase font-body select-none">
        Loading {Math.round(progress * 100)}%
      </p>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────
   WindowWipe — main export
────────────────────────────────────────────────────────────────── */
export default function WindowWipe() {
  const containerRef   = useRef<HTMLDivElement>(null)
  const canvasRef      = useRef<HTMLCanvasElement>(null)
  const framesRef      = useRef<HTMLImageElement[]>([])
  const currentIdxRef  = useRef(0)
  const rafRef         = useRef(0)

  const [loaded,      setLoaded]      = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)

  /* ── Scroll progress (0 → 1 across the full 400 vh container) ── */
  const { scrollYProgress } = useScroll({
    target:  containerRef,
    offset:  ['start start', 'end end'],
  })

  // Transforms defined unconditionally (React rules of hooks)
  const scrollIndicatorOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0])
  const overlayContainerOpacity = useTransform(
    scrollYProgress,
    // Fade overlays in once loading is done — handled via state, but we
    // keep a subtle entrance at the very start
    [0, 0.02],
    [0.85, 1],
  )

  /* ── Preload all 102 frames ────────────────────────────────────── */
  useEffect(() => {
    const imgs: HTMLImageElement[] = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image()
      img.src = frameUrl(i + 1)
      return img
    })

    let settled = 0
    const onSettle = () => {
      settled++
      setLoadProgress(settled / FRAME_COUNT)
      if (settled === FRAME_COUNT) {
        framesRef.current = imgs
        setLoaded(true)
      }
    }

    imgs.forEach(img => {
      // Attach after src assignment so the event can still fire for cached images
      if (img.complete) {
        onSettle()
      } else {
        img.onload  = onSettle
        img.onerror = onSettle // count broken frames so we never get stuck
      }
    })

    return () => {
      imgs.forEach(img => { img.onload = null; img.onerror = null })
    }
  }, [])

  /* ── Canvas sizing — runs on mount and window resize ──────────── */
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = window.devicePixelRatio ?? 1
    canvas.width  = window.innerWidth  * dpr
    canvas.height = window.innerHeight * dpr
    // Redraw current frame at new size
    drawFrameAt(currentIdxRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    resizeCanvas()
    const ro = new ResizeObserver(resizeCanvas)
    const sticky = canvasRef.current?.parentElement
    if (sticky) ro.observe(sticky)
    return () => ro.disconnect()
  }, [resizeCanvas])

  /* ── Core draw function ────────────────────────────────────────── */
  // Defined with useCallback so the scroll effect's dep array is stable
  const drawFrameAt = useCallback((idx: number) => {
    const canvas = canvasRef.current
    const img    = framesRef.current[idx]
    if (!canvas || !img?.complete || img.naturalWidth === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio ?? 1
    const W   = canvas.width  / dpr   // logical CSS pixels
    const H   = canvas.height / dpr

    // Reset transform for this draw call (idempotent, no accumulation)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Fill letterbox / pillarbox with the dark background
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, W, H)

    // Contain-fit: scale the 800×496 frame to fill the viewport
    // without cropping, maintaining the source aspect ratio
    const scale = Math.min(W / NATIVE_W, H / NATIVE_H)
    const drawW = NATIVE_W * scale
    const drawH = NATIVE_H * scale
    const x     = (W - drawW) / 2
    const y     = (H - drawH) / 2

    ctx.drawImage(img, x, y, drawW, drawH)
  }, [])

  /* ── Scroll → frame index ──────────────────────────────────────── */
  useEffect(() => {
    if (!loaded) return

    // Paint frame 0 as soon as loading completes
    drawFrameAt(0)

    const unsubscribe = scrollYProgress.on('change', (v) => {
      // Clamp and round to nearest integer frame index
      const idx = Math.min(
        Math.round(v * (FRAME_COUNT - 1)),
        FRAME_COUNT - 1,
      )

      // Skip re-draw if same frame (avoids redundant canvas writes)
      if (idx === currentIdxRef.current) return
      currentIdxRef.current = idx

      // Batch via rAF to align with browser paint cycle
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => drawFrameAt(idx))
    })

    return () => {
      unsubscribe()
      cancelAnimationFrame(rafRef.current)
    }
  }, [loaded, scrollYProgress, drawFrameAt])

  /* ── Render ──────────────────────────────────────────────────────*/
  return (
    <section
      ref={containerRef}
      className="relative h-[400vh]"
      aria-label="Scrolling window-cleaning animation"
    >
      {/* ── Sticky viewport ─────────────────────────────────────── */}
      <div
        className="sticky top-0 h-screen w-full overflow-hidden"
        style={{ background: BG }}
      >
        {/* Frame canvas — fills the sticky pane */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
        />

        {/* Loading overlay — unmounts when done */}
        {!loaded && <LoadingOverlay progress={loadProgress} />}

        {/* Text overlays — always mounted; opacity-0 until loaded */}
        <motion.div
          style={{ opacity: loaded ? overlayContainerOpacity : 0 }}
          className="absolute inset-0 pointer-events-none"
        >
          {OVERLAYS.map((overlay, i) => (
            <Overlay key={i} {...overlay} progress={scrollYProgress} />
          ))}
        </motion.div>

        {/* Scroll indicator — fades out after first 6% of scroll */}
        <motion.div
          style={{ opacity: scrollIndicatorOpacity }}
          aria-hidden="true"
          className="absolute bottom-8 left-1/2 -translate-x-1/2
                     flex flex-col items-center gap-2 pointer-events-none select-none"
        >
          <span className="text-white/30 text-[10px] tracking-[0.28em] uppercase font-body">
            Scroll
          </span>
          {/* Animated line */}
          <div className="w-px h-7 bg-gradient-to-b from-white/25 to-transparent" />
          {/* Bouncing dot */}
          <div className="w-1 h-1 rounded-full bg-teal/70 animate-bounce" />
        </motion.div>

        {/* Accessible: static text for screen readers */}
        <p className="sr-only">
          A cinematic scroll animation showing a squeegee wiping a dirty window clean,
          representing Precision Window Cleaning's professional service across SW Oklahoma.
        </p>
      </div>
    </section>
  )
}
