# 03 — Website Build Brief
**Client:** Precision Window Cleaning | **Market:** SW Oklahoma (Duncan, Chickasha, Lawton)

---

## Design Direction

### Color Palette

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Deep Navy | `#1B3A4B` | Hero bg, footer, headings — pulled from logo |
| Secondary | Teal Accent | `#2A8FA8` | Buttons, highlights, dividers |
| Accent | Warm Amber | `#F0A500` | Star ratings, CTAs, key callouts |
| Light BG | Cream | `#F7F4EE` | Alt sections, cards — matches logo bg |
| Dark BG | Midnight | `#0D2232` | Dark sections, footer |
| Body Text | Slate | `#2D3748` | All body copy |
| White | Pure | `#FFFFFF` | Cards, hero text on dark |

**Why this palette:** The logo is already navy on cream — the site must feel like an extension of that asset, not a contradiction of it. Teal accent adds freshness without abandoning the palette. Amber makes ratings and CTAs feel warm and trustworthy, not aggressive.

**Avoid:** Generic blue + white (looks like every plumber's site). Pure black backgrounds (harsh). Gradients that fight the logo.

---

### Typography

| Role | Font | Weight | Source |
|------|------|--------|--------|
| Display / Hero | Playfair Display | 700 Bold | Google Fonts |
| Section Headings | DM Serif Display | 400 Regular | Google Fonts |
| Body / UI | Inter | 400/500/600 | Google Fonts |
| Accent / Labels | Inter | 700 Uppercase, letter-spacing 0.1em | Google Fonts |

**Why Playfair + Inter:** Playfair has the same artisan premium quality as their vintage badge logo — it's the typographic equivalent of the squeegee icon. Inter is the industry-standard legibility workhorse. This pairing is used by brands like Squarespace and Notion for exactly this reason: premium feel without sacrificing readability.

**Avoid:** Montserrat (overused in the home services space), script fonts (unreadable on mobile), all-caps body text.

---

### Photography Style
- **Hero:** Dramatic low-angle exterior shot — clean glass reflecting blue sky, or a pro with a squeegee on a large commercial window
- **Services:** Close-up detail shots — water beading on glass, before/after comparisons, clean gutters
- **About/Team:** Genuine candid photo of the owner/team at work — not stock photos
- **Color grade:** Slightly cool/crisp tones to reinforce the "clean" brand promise

**Asset strategy:** Use placeholder images from Unsplash (window cleaning) for launch; replace with real job photos ASAP. The before/after section uses a CSS slider with two static images.

---

### Animation Recommendations (GSAP + ScrollTrigger)

| Element | Animation | Timing |
|---------|-----------|--------|
| Hero headline | Fade up + stagger per word | 0.8s, ease out |
| Hero subtext | Fade up, 200ms delay after headline | 0.6s |
| Hero CTA buttons | Scale from 0.9 + fade | 0.4s, delayed |
| Stat counters | Count up from 0 on enter viewport | 1.5s |
| Service cards | Fade up, stagger left-to-right | 0.15s between cards |
| Testimonial cards | Slide in from left | 0.5s per card |
| Section headlines | Mask reveal (clip-path) | 0.7s |
| Nav | Shrink on scroll, add bg blur | Instant |
| Before/after slider | Drag-to-reveal CSS interaction | — |
| Footer CTA | Parallax drift | Subtle, 20px max |

**Avoid:** Bounce easing (feels cheap). Animations over 1.2s (too slow). Motion that distracts from the copy.

---

### What to AVOID
Based on competitor analysis failures:
- ❌ Generic hero with stock photo of a random house — every competitor does this
- ❌ Testimonials without platform attribution (Google badge, Facebook icon)
- ❌ Only one CTA — always offer quote form + phone + text
- ❌ No service area list — massive missed SEO opportunity
- ❌ Design that looks like it was made on Wix (the current site)
- ❌ Yellow/green color schemes (Freshwater, Mr. Clear territory)

---

## Site Architecture

### Pages to Build

| Page | URL | Purpose |
|------|-----|---------|
| Home | `/index.html` | Primary conversion — hero, trust signals, services overview, reviews, CTA |
| Services | `/services.html` | SEO + detail — full service descriptions, pricing signal, FAQs |
| About | `/about.html` | Trust building — story, values, team photo, Golden Rule philosophy |
| Service Areas | `/service-areas.html` | Local SEO — one section per city with targeted copy |
| Portfolio | `/portfolio.html` | Visual proof — before/after gallery, recent jobs |
| Contact | `/contact.html` | Conversion — form, phone, map embed |
| 404 | `/404.html` | UX safety net |

### Navigation Structure
```
[Logo] [Home] [Services] [About] [Portfolio] [Service Areas] [Contact]
                                                        [📞 580-678-9586] [GET A QUOTE →]
```
- Phone number always visible in nav on desktop
- Mobile: hamburger with full-screen overlay menu
- Sticky nav after 80px scroll with backdrop blur

---

### Content Hierarchy — Homepage

1. **Hero** — Headline + sub + 2 CTAs + hero image + 3 trust badges (stars / insured / guaranteed)
2. **Social Proof Bar** — "500+ happy customers" (or real number) + Google rating badge + years in business
3. **Services Overview** — 3 cards (Window / Gutter / Pressure Wash) with icons + brief descriptions + "Learn More"
4. **Why Precision** — 4 differentiators (Local Roots, Free Estimates, Golden Rule, Guaranteed) with icons
5. **Before/After** — Interactive slider showing a real job result
6. **Testimonials** — 3–5 reviews with Google attribution badges + star ratings + full names
7. **Service Areas** — Grid of city names with subtle map background
8. **Final CTA** — Full-width dark section: "Ready for spotless windows?" + quote form + phone number

---

## CTA Strategy

| Page | Primary CTA | Secondary CTA |
|------|------------|---------------|
| Home | "Get a Free Estimate" (form) | "Call 580-678-9586" |
| Services | "Get a Quote for [Service]" | "See Our Work" |
| About | "Meet the Team → Book a Job" | — |
| Portfolio | "Get Your Property This Clean" | — |
| Service Areas | "Get a Free Estimate in [City]" | — |
| Contact | "Submit Quote Request" | Phone + Text |

**Rule:** Never more than 2 CTAs per section. Primary always higher contrast. Always pair a commitment CTA with a zero-friction CTA.

---

## Content Framework

### Homepage Headline Options (3 tested formulas)

**Formula A — Outcome + Location:**
> "Spotless Windows, Gutters, and More — Serving Duncan, Lawton & SW Oklahoma"

**Formula B — Promise + Differentiator:**
> "SW Oklahoma's Window Cleaning Experts — Satisfaction Guaranteed, Every Time"

**Formula C — Benefit-first + Social Proof anchor:**
> "Your Neighbors Trust Us. Your Windows Will Thank You."
> *500+ homes and businesses served across SW Oklahoma*

**Recommendation:** Formula A for H1 (clear, SEO-friendly), Formula C for H2 subtext (emotional + social proof).

---

### Value Proposition Structure (per section)
Each benefit section should follow: **Icon → Benefit Headline → 1-sentence proof statement**

Example:
> ⭐ **Satisfaction Guaranteed**
> We don't leave until you're happy — or we come back for free.

---

### SEO Keyword Targets

| Keyword | Intent | Target Page |
|---------|--------|-------------|
| window cleaning Duncan OK | Local | Home + Service Areas |
| window cleaning Lawton OK | Local | Service Areas |
| window cleaning Chickasha OK | Local | Service Areas |
| gutter cleaning SW Oklahoma | Local | Services |
| pressure washing Duncan Oklahoma | Local | Services |
| professional window cleaning Oklahoma | Broad | Home |
| residential window cleaning near me | Intent | Home |

---

## Conversion Playbook

**Primary Conversion Goal:** Quote form submission or phone call

**Lead Capture Strategy:**
- Free estimate form: Name, Phone, Email, Service type, City — 5 fields max
- Sticky "Get a Quote" button on mobile (fixed bottom bar)
- Quote form appears in hero, mid-page, and footer — 3 touchpoints

**Social Proof Plan:**
| Element | Placement | What to Collect First |
|---------|-----------|----------------------|
| Google star rating + count | Nav bar + hero | Ask existing customers for Google reviews |
| Named testimonials with photo | Homepage | Ask Dave Reddington, Amelia, Kenny for photos |
| "X jobs completed" counter | Social proof bar | Track internally |
| Before/after photos | Portfolio + homepage | Photograph every job for 30 days |

**Trust Signal Checklist:**
- [x] "Satisfaction Guaranteed" badge
- [x] "Locally Owned & Operated" badge
- [x] "Free Estimates" badge
- [ ] "Fully Insured" badge (add to branding)
- [ ] "X+ Google Reviews" badge (collect reviews first)
- [ ] "Licensed & Bonded" (verify and add if applicable)
