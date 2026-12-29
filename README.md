# Wastedge Global Solutions Private Limited (`wastedge.in`)

Official web platform for **Wastedge Global Solutions Private Limited** — doorstep scrap collection, old appliance buyback, transparent digital weighing, and instant UPI or cash payouts in Delhi NCR.

- **Tagline:** Rethink • Recover • Regenerate
- **Support Phone:** `+91 96504 66229` (Daily, 8:30 AM – 7:30 PM)
- **Email:** `info@wastedge.in` | `legal@wastedge.in`
- **Address:** B-4, Hari Nagar Part-2, Badarpur, South Delhi - 110044

---

## Tech Stack

- **Frontend:** React 19, TypeScript, React Router DOM v7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), Geist & Urbanist typography
- **Icons & Visuals:** Lucide React SVG icons + custom 3D isometric SVGs & optimized transparent PNGs in `public/rates/`, `public/icons/`, and `public/illustrations/`
- **Backend / Auth:** Supabase (`@supabase/supabase-js`)
- **Build & Serve:** Vite 6 + Express (`server.js`)

---

## Key Features & Pages

- **Home (`/`):** Top live rate ticker strip with product thumbnails, visual-first hero with an auto-playing 3-scene explainer reel (`HeroExplainerReel`), illustrated category cards, simple 3-step visual workflow, and interactive `Interactive3DStage` appliance showcase.
- **Live Scrap Rates (`/rates`):** Searchable, category-filtered rate card covering 45+ items across Normal Recyclables, Large Appliances, Small Appliances, IT & E-Waste, and Vehicle Scrap with 3D product visuals and interactive `TiltCard` depth effects.
- **Book Pickup (`/book`):** Interactive basket payout estimator, address validation, optional scrap photo upload, guest WhatsApp dispatch confirmation, and authenticated Supabase request creation.
- **About (`/about`) & Terms (`/terms`):** Editorial company overview, circular-economy highlights, registered office details, clause-numbered terms of service, and privacy policy.
- **Auth & Dashboards (`/login`, `/register`, `/customer-dashboard`, `/vendor-dashboard`, `/admin-dashboard`):** Email/password and Phone OTP login, role-based dashboards (lazy-loaded), and realtime pickup updates via Supabase.

---

## Local Installation & Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Start local development server (port 3000)
npm run dev

# 4. Run TypeScript type check
npm run lint

# 5. Build production bundle (outputs to dist/)
npm run build
```

---

## External Configuration Notes

- **Supabase Auth & Database:** Run `DATABASE_SCHEMA.sql` in your Supabase project SQL editor and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (or your hosting provider's environment variables panel).
- **Phone OTP Login:** Requires an SMS provider (such as Twilio or MessageBird) enabled under **Authentication → Providers → Phone** in Supabase.
- **WhatsApp Booking Confirmation:** Uses direct `https://wa.me/919650466229` links (no API credentials required).

---

## Deployment Instructions (`wastedge.in`)

### Option A: Static Hosting (Vercel / Netlify / Cloudflare Pages / Nginx / Hostinger)

1. Run `npm run build` to generate the `dist/` directory.
2. Set build command to `npm run build` and output directory to `dist`.
3. Configure SPA fallback so all routes rewrite to `/index.html` (e.g., `try_files $uri $uri/ /index.html;` on Nginx, or `/* /index.html 200` on Netlify).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment variable settings.

### Option B: Node / Express / Container Hosting

1. Run `npm install && npm run build`.
2. Start the included Express server (`server.js`), which serves `dist/` with security headers and SPA fallback:
   ```bash
   node server.js
   ```
3. Bind your reverse proxy (Nginx / Caddy / Cloud Run) to `PORT` (default `3000`) and point `wastedge.in` DNS (`A` / `CNAME`) with HTTPS enabled.
