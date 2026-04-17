import { Suspense } from 'react'
import WindowWipe from '@/components/WindowWipe'

/* ──────────────────────────────────────────────────────────────────
   Page metadata — consumed by layout.tsx template
────────────────────────────────────────────────────────────────── */
export const metadata = {
  title:       'Precision Window Cleaning | SW Oklahoma',
  description: 'Professional window cleaning, gutter cleaning, and pressure washing in Duncan, Chickasha, Lawton, and SW Oklahoma. Free estimates. Satisfaction guaranteed.',
  openGraph: {
    url:   'https://www.precisionwindowclean.com/',
    title: 'Precision Window Cleaning | SW Oklahoma',
  },
}

/* ──────────────────────────────────────────────────────────────────
   WindowWipe fallback — shown before the client bundle hydrates.
   Matches the canvas background exactly so there's no flash.
────────────────────────────────────────────────────────────────── */
function HeroFallback() {
  return (
    <div
      className="h-screen w-full bg-[#0A0A0A] flex flex-col items-center justify-center gap-6"
      aria-hidden="true"
    >
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-teal animate-spin" />
      </div>
      <p className="text-white/25 text-[11px] tracking-[0.28em] uppercase font-body">
        Loading
      </p>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────
   Page — server component (no 'use client').
   WindowWipe is a client component; Suspense gives a server-rendered
   fallback while the client bundle loads and frames preload.
────────────────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <main>
      {/* ── Scroll-animated hero ───────────────────────────────── */}
      <Suspense fallback={<HeroFallback />}>
        <WindowWipe />
      </Suspense>

      {/* ── Content below the hero ─────────────────────────────── */}
      {/* The hero's CTA links to /contact. The sections below are
          placeholders — wire to your existing static pages or
          migrate them as Next.js routes. */}
      <section
        id="services"
        className="bg-[#F7F4EE] py-24 text-center"
      >
        <div className="max-w-3xl mx-auto px-6">
          <p className="font-heading text-navy text-4xl font-bold mb-4">
            Every Surface, Spotless.
          </p>
          <p className="font-body text-slate-600 text-lg leading-relaxed">
            Window cleaning · Gutter cleaning · Pressure washing
            <br />
            Serving Duncan, Chickasha, Lawton, Elgin, Fletcher &amp; Sterling.
          </p>
        </div>
      </section>
    </main>
  )
}
