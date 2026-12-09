# Tanmay Kumar Swain — Starberry Dusk Portfolio

Personal developer portfolio for **Tanmay Kumar Swain** (`tanXnyx`) — Software & Platform Engineer, Platform Development Engineering Intern at Deloitte India, and IEEE OAIC 2026 research author.

**Live Site:** https://tanmay-portfolio-blond.vercel.app

---

## Overview

Built with **Next.js 16 (App Router)** and **React 19** in pure JavaScript (`.js`/`.jsx`), pairing an interactive **Three.js / React Three Fiber** centerpiece with scroll-reactive 2D canvas effects, structured UI motion, and hardened API routes.

### Key Highlights
- **3D Crescent Moon Diorama (`StarberryScene`):** Interactive React Three Fiber crescent moon with faceted 5-point pastel star crystals that jump to `#projects`, OrbitControls, seasonal color palettes, and an accessible SVG fallback when WebGL is unavailable or reduced motion is preferred.
- **Seasonal Anime Sky (`AnimeSkyLayer` & `MotionShell`):** Full-viewport 2D canvas with twinkling stars, scroll-triggered shooting stars, star click-sparks (`ClickSpark`), and scroll-velocity particles that switch automatically by season (**Spring** sakura petals, **Summer** fireflies, **Autumn** maple leaves, **Winter** snowfall) with a manual preview toggle.
- **Filterable Works & Modals (`ProjectsBento`):** Category filters (`All`, `Platform & AI`, `Full-Stack`, `Systems & ML`) with keyboard-accessible detail modals covering `LogTriage AI`, `Campus Food Sustainability`, `C++20 TCP Network Transfer Engine`, and `Cab Telemetry & Booking Portal`, plus optional MongoDB-backed entries.
- **Skills Matrix & Career Timeline (`SkillsMatrix`, `ExperienceTimeline`):** GPU-composited progress indicators and a scroll-linked career/education timeline.
- **Smart Navigation & Reload Restoration (`Navbar`):** Floating navigation bar that tracks active sections, restores section scroll position on page reload, and adapts the Resume action automatically via `GET /api/resume?meta=1` (`Resume` PDF download when available locally or in MongoDB, or `Request Resume` scrolling to `#contact` when no public PDF is deployed).
- **Hardened APIs & Feature-Flagged Admin (`src/proxy.js`, `next.config.mjs`):** Strict security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`), contact form rate-limiting + Zod validation + honeypot (`/api/contact`), and a disabled-by-default `/admin` upload studio that returns `404` unless `ENABLE_ADMIN_STUDIO=true` is explicitly configured with `ADMIN_SECRET` and `MONGODB_URI`.

---

## Tech Stack

- **Framework & Runtime:** Next.js `16.4.6` (App Router), React `19.3.0`, Node.js runtime API routes
- **3D & Motion:** Three.js, `@react-three/fiber`, `@react-three/drei`, `motion`
- **Styling & Typography:** Tailwind CSS `3.4.17`, local Fontsource (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), `lucide-react`
- **Validation & Persistence:** `zod`, `mongodb` (optional — portfolio works without a database)

---

## Project Structure

```text
src/
├── proxy.js                         # Returns HTTP 404 on /admin* unless ENABLE_ADMIN_STUDIO=true
├── app/
│   ├── layout.jsx                   # Root layout, metadata, local Fontsource fonts
│   ├── page.jsx                     # Main landing page sections & footer
│   ├── admin/                       # Optional secret-gated resume & highlight studio
│   └── api/
│       ├── contact/route.js         # Rate-limited & Zod-validated contact endpoint
│       ├── items/route.js           # Optional MongoDB portfolio highlights endpoint
│       └── resume/route.js          # Metadata check & PDF stream endpoint
├── components/
│   ├── canvas/StarberryScene.jsx    # Three.js crescent moon + star crystals + SVG fallback
│   ├── ui/                          # AnimeSkyLayer, MotionShell, BlurText, ClickSpark, Magnet, SpotlightCard
│   ├── Navbar.jsx                   # Floating nav, section snap restoration, Resume fallback CTA
│   ├── Hero.jsx
│   ├── ProjectsBento.jsx
│   ├── SkillsMatrix.jsx
│   ├── ExperienceTimeline.jsx
│   ├── ContactSection.jsx
│   └── AdminStudioClient.jsx
├── data/portfolioData.js            # Profile info, projects, skills, and experience data
└── lib/
    ├── mongodb.js                   # Pooled MongoDB client & timing-safe admin secret check
    ├── season.js                    # Seasonal detection & palette helpers
    └── security.js                  # Client IP extraction, rate limiter, same-origin checks
```

---

## Running Locally

### 1. Install dependencies & start dev server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Useful scripts

```bash
npm run lint     # Run ESLint across the codebase
npm run build    # Production webpack build
npm run start    # Serve production build locally
```

### 3. Optional Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local` only if you want to enable MongoDB persistence and `/admin` uploads locally (keep `.env.local` and `public/resume.pdf` untracked — both are ignored by `.gitignore`):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string for resume & highlight storage |
| `MONGODB_DB` | Database name (defaults to `portfolio`) |
| `ADMIN_SECRET` | Secret sent in `x-admin-secret` / Bearer header for `/admin` writes |
| `ENABLE_ADMIN_STUDIO` | Set to `"true"` locally to enable `/admin`, `POST /api/resume`, and `/api/items` writes (returns `404` when unset) |
