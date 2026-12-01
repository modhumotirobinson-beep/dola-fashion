# DOLA FASHION — Design Preview (Delivery A)

Clickable **Angular 19 (standalone)** prototype of the DOLA FASHION platform: premium women's fashion e-commerce, custom tailoring with female home measurement, factory production, inventory and business management.

> **This is the design-approval build.** Everything runs in the browser with demo data. No backend, database, payment, SMS, email or WhatsApp integration exists yet — those arrive in Delivery B after you approve the design.

## What's in the preview

| Area | Where (hash routes) | Highlights |
|---|---|---|
| Public site | `/` `/shop` `/product/:slug` `/designs` `/custom-tailoring` `/about` `/our-story` `/outlet` `/contact` `/faq` `/blog` `/privacy` `/terms` `/returns` `/delivery` | 17-section homepage, mega-menu, search, cart drawer, quick view, wishlist, EN / বাংলা toggle (limited dictionary) |
| Booking wizard | `/book` | 6 steps, validation, live design preview, slot grid, **double-booking prevention**, booking ID, `.ics` download |
| Cart & checkout | `/cart` `/checkout` | Coupon `DOLA10`, free delivery over ৳5,000, simulated payment |
| Customer account | `/account/*` | 12 sections, saved measurement profiles with versions, customer approval, different tracking flows for custom vs ready-made orders |
| Admin | `/admin/*` | Dashboard (8 KPIs, 6 charts), all 21 modules, booking → staff assignment (verified female staff only), roles & permissions matrix, CSV export |
| Staff portal | `/staff/*` | Mobile-first, 9-step visit workflow, measurement form (in/cm, garment templates), customer approval, attendance & leave |
| Factory | `/factory/*` | 10-stage production board, **QC gate** (no *Ready for Delivery* without QC approval), inventory deducted at Cutting |
| Role chooser | `/login` | Pick a preview role — also available from the **Preview** button (bottom-left) |

Cross-portal flows work end to end: a booking appears for admin → is assigned to a verified, free staff member → staff submit measurements → customer approves → admin verifies; QC approval and inventory consumption are enforced in production.

## Run locally

```bash
cd frontend
npm ci
npm start          # http://localhost:4200
npm run build      # production build → dist/dola-fashion-web/browser
```

Requires Node 20+ (22 recommended).

## Deploy to GitHub Pages

1. Push this repo to GitHub (default branch `main`).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow `.github/workflows/deploy-pages.yml` builds with `--base-href /<repo-name>/` and publishes. The URL appears in the workflow run summary.

Routing uses the URL hash (`/#/shop`), so deep links work on Pages without extra configuration.

## What is real and what is simulated

| Real in the preview | Simulated (clearly labelled in the UI) |
|---|---|
| Validation, filtering, search, cart maths, slot availability, double-booking checks, role-restricted staff assignment, measurement approval chain, QC gate, inventory deduction, charts, CSV export | Payments (bKash, Nagad, card), SMS/email/WhatsApp, authentication, file upload (stays in the browser), PDF invoices, all customer/order/finance data, ratings and counts |

Demo state (cart, wishlist, bookings you create) is stored in `localStorage` under keys prefixed `dola.`. Clear site data to reset.

## Imagery

No photography was available, so garments are rendered by a built-in SVG art engine (`src/app/shared/ui/art.ts`). To use real photos, add URLs to a product's `photos` array in `src/app/core/data/catalog.data.ts`; the card, gallery and quick view pick them up automatically (first two photos are used for the hover effect).

## Project structure

```
frontend/src/
  styles/            design tokens, base, shared components (SCSS)
  app/
    core/            models, demo data, signal-based services (cart, booking, factory, inventory …)
    shared/          art engine, charts, UI components, pipes
    layouts/         public layout (announcement bar, mega-menu, drawer, footer)
    features/        home, shop, product, designs, custom, booking, cart, pages, account, admin, staff, ops
docs/backend-plan.md   Delivery B architecture (ASP.NET Core 10, EF Core, SQL Server 2022)
```

## Accessibility & performance

Semantic landmarks, keyboard-operable controls, visible focus, `prefers-reduced-motion` respected. Initial bundle ≈ 120 kB gzip; every feature area is lazy-loaded. Fonts are self-hosted.

## Next: Delivery B

After design approval: Angular 19 + ASP.NET Core 10 Web API + SQL Server 2022. See [`docs/backend-plan.md`](docs/backend-plan.md) for the proposed solution layout, entities and open questions.
