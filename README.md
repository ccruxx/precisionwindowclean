# Precision Window Cleaning — Website

Premium static website for Precision Window Cleaning, serving Duncan, Chickasha, Lawton, and SW Oklahoma.

**Stack:** HTML5 · CSS3 · Vanilla JavaScript · GSAP 3 (CDN) · Google Fonts (CDN)
**Design system:** Navy `#1B3A4B` / Teal `#2A8FA8` / Amber `#F0A500` / Cream `#F7F4EE`
**Typography:** Playfair Display (display) + DM Serif Display (headings) + Inter (body)

---

## Project Structure

```
precisionwindowclean/
├── research/
│   ├── 01-client-brand.md          Brand extraction
│   ├── 02-competitor-analysis.md   Niche research + competitor scores
│   ├── 03-build-brief.md           Master design + content brief
│   ├── niche-analysis-report.md    Client-facing lead magnet report
│   └── 04-quality-audit.md         Final QA checklist + results
└── site/
    ├── index.html                   Homepage
    ├── services.html                Services detail + FAQ
    ├── about.html                   Company story + values
    ├── portfolio.html               Before/after gallery
    ├── service-areas.html           City-specific landing sections
    ├── contact.html                 Quote request form
    ├── 404.html                     Custom error page
    ├── sitemap.xml
    ├── robots.txt
    ├── css/
    │   ├── style.css                Global styles + design system
    │   └── pages.css                Inner page components
    ├── js/
    │   └── main.js                  Nav, GSAP animations, BA slider, form
    └── assets/
        ├── logo.png                 ← ADD: Download from Wix, save here
        ├── favicon.png              ← ADD: Export 32x32 from logo
        ├── og-image.jpg             ← ADD: Create 1200x630 branded image
        └── portfolio/               ← ADD: Real job before/after photos
```

---

## Before You Launch

### Step 1 — Add the logo
Download the existing logo from:
```
https://static.wixstatic.com/media/d0275a_a9fc2c2a9c3e425f87e346054302a0db~mv2.png
```
Save it as `site/assets/logo.png`.

Export a 32×32 pixel version as `site/assets/favicon.png`.

### Step 2 — Add real photos
Replace every `<div class="img-placeholder">` or `<div class="portfolio-item-placeholder">` with real `<img>` tags pointing to job photos. Compress images with [squoosh.app](https://squoosh.app) before adding.

### Step 3 — Wire the contact form
The form has `action="#"` — replace with a real endpoint. Easiest options:

**Option A — Formspree (free tier available):**
1. Create account at formspree.io
2. Create a new form, get your endpoint URL
3. Replace `action="#"` with `action="https://formspree.io/f/YOUR_ID"`
4. Add `method="POST"` (already present)

**Option B — Netlify Forms (free, automatic if hosting on Netlify):**
Add `netlify` attribute to the form tag: `<form netlify ...>`

### Step 4 — Add Nano Banana 3D asset
The hero section has a clearly marked placeholder:
```html
<!-- NANO BANANA ASSET HERE — 3D window/squeegee render, 1920×1080, transparent bg, placed right side -->
```
Generate a 3D render of a window/squeegee tool and place it as an absolutely positioned image in `.hero-bg` with `z-index: 1`.

### Step 5 — Add Google Analytics / Plausible
Add before closing `</head>` on all pages:
```html
<!-- Plausible (privacy-friendly) -->
<script defer data-domain="precisionwindowclean.com" src="https://plausible.io/js/script.js"></script>
```

---

## Deployment

### Option A — Vercel (Recommended)
```bash
npm i -g vercel
cd site/
vercel
# Follow prompts — it'll auto-detect static HTML, deploy in seconds
# Custom domain: vercel domains add precisionwindowclean.com
```

### Option B — Netlify
1. Drag and drop the `site/` folder to [netlify.com/drop](https://app.netlify.com/drop)
2. Set custom domain in Netlify dashboard
3. If using Netlify Forms: add `netlify` attribute to form tags

### Option C — Traditional Hosting (GoDaddy, SiteGround, etc.)
Upload the contents of `site/` to the `public_html` or `www` folder via FTP.

---

## Post-Launch Checklist

- [ ] Set up [Google Business Profile](https://business.google.com) — #1 local SEO action
- [ ] Submit sitemap.xml to Google Search Console
- [ ] Ask 10 customers for Google reviews (use a short link: `g.page/[business-name]/review`)
- [ ] Set up form email notifications so leads don't get missed
- [ ] Monitor Google Analytics for traffic sources within 30 days

---

## Design Tokens (Quick Reference)

```css
--navy:      #1B3A4B   /* Primary / hero bg */
--navy-dark: #0D2232   /* Footer / dark sections */
--teal:      #2A8FA8   /* Buttons / links / accents */
--amber:     #F0A500   /* Stars / CTAs / highlights */
--cream:     #F7F4EE   /* Alternate section bg */
--font-display: 'Playfair Display'
--font-heading: 'DM Serif Display'
--font-body:    'Inter'
```

---

## Customization Notes

- **Phone number:** Search and replace `580-678-9586` / `5806789586` across all files to update
- **Stat counters:** Update `data-count` attributes in the proof bar (index.html, `.proof-number`)
- **Google reviews badge:** When you have 20+ reviews, get embed code from Google and replace `.hero-reviews` placeholder
- **Rain guarantee:** If you decide to offer a rain guarantee, search for "7 day" in the research files — the brief recommends adding this to the homepage

---

*Built with the 12K Site Builder workflow. All research files in `/research/` are deliverables.*
