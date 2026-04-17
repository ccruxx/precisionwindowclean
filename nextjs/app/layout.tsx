import type { Metadata } from 'next'
import { Playfair_Display, DM_Serif_Display, Inter } from 'next/font/google'
import './globals.css'

/* ──────────────────────────────────────────────────────────────────
   next/font — self-hosted, zero-CLS, no external network request.
   Each font is injected as a CSS custom property that Tailwind's
   font-heading / font-display / font-body utilities consume.
────────────────────────────────────────────────────────────────── */

const playfair = Playfair_Display({
  subsets:  ['latin'],
  weight:   ['700', '900'],
  variable: '--font-heading',
  display:  'swap',
})

const dmSerif = DM_Serif_Display({
  subsets:  ['latin'],
  weight:   ['400'],
  variable: '--font-display',
  display:  'swap',
})

const inter = Inter({
  subsets:  ['latin'],
  weight:   ['400', '500', '600', '700'],
  variable: '--font-body',
  display:  'swap',
})

export const metadata: Metadata = {
  title: {
    default:  'Precision Window Cleaning | SW Oklahoma',
    template: '%s | Precision Window Cleaning',
  },
  description:
    'Professional window cleaning, gutter cleaning, and pressure washing in Duncan, Chickasha, Lawton, and SW Oklahoma. Free estimates.',
  metadataBase: new URL('https://www.precisionwindowclean.com'),
  openGraph: {
    siteName: 'Precision Window Cleaning',
    locale:   'en_US',
    type:     'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      // All three font variables available on every page via CSS custom properties
      className={`${playfair.variable} ${dmSerif.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
