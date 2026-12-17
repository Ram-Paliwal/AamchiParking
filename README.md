# AamchiParking

[![Live Demo](https://shields.io)](https://aamchiparking.vercel.app/)

Side-lane parking discovery and occupancy management platform for Nagpur, Maharashtra.

Built to help drivers find available, NMC-approved side-lane parking near busy commercial areas (Sadar, Sitabuldi, Dharampeth, Civil Lines) instead of crowding main roads.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Maps:** Leaflet + OpenStreetMap
- **Charts:** Recharts
- **Backend / Auth:** Supabase (PostgreSQL, Auth, RLS, RPC)
- **i18n:** `i18next` (English, Marathi, Hindi)
- **QR Codes:** `qrcode.react`

## Project Structure

```text
src/
├── components/
│   ├── layout/        # Shared dashboard shell
│   ├── map/           # Leaflet map component centered on Sadar, Nagpur
│   └── ui/            # Theme toggle, language switcher, demo banner
├── contexts/          # Auth, Theme, and ParkingData state
├── data/              # Simulated Nagpur demo data (used when Supabase env is unset)
├── i18n/              # EN / MR / HI translations
├── lib/               # Supabase client initialization
├── pages/
│   ├── admin/         # NMC Admin console (zones, QR download, analytics, complaints)
│   ├── attendant/     # Mobile-friendly occupancy & verification view
│   ├── driver/        # Driver map, recommendations, history, saved zones
│   ├── AuthPage.tsx
│   ├── LandingPage.tsx
│   ├── PublicExplorePage.tsx
│   └── PublicQRZonePage.tsx
├── types/             # TypeScript interfaces
└── utils/             # Distance/walking helpers, trust score, recommendation ranking
supabase/
├── migrations/        # Schema, RLS policies, and atomic occupancy RPC
└── seed.sql           # Simulated Nagpur zones and roadside observations
```

## Running Locally

### Quick Start (Windows)

Double-click `run.bat` or run:

```cmd
.\run.bat
```

### Manual Setup

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

If `.env` is not configured, it starts in **Demo Mode** using simulated Nagpur data and lets you switch between Driver, Attendant, and NMC Admin roles from the sign-in page.

## Connecting Supabase

1. Copy `.env.example` to `.env` and add your project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
3. Optionally run `supabase/seed.sql` to load the sample Nagpur zones.

## Key Implementation Notes

- **Trust Score (`src/utils/trustScore.ts`):** Computes a 0–100 confidence score from update recency (40%), verification source quality (35%), and historical consistency (25%). Zones without updates in the last 120 minutes are marked unverified.
- **Recommendations (`src/utils/recommendations.ts`):** Deterministic ranking using availability (35%), destination proximity (25%), confidence (20%), convenience (10%), and affordability (10%). Full, inactive, unapproved, and blocked zones are excluded.
- **Occupancy Updates:** Handled atomically via the `update_zone_occupancy` PostgreSQL function with row-level locking (`FOR UPDATE`) and bounds checks (`0 <= occupied <= total`).
- **QR Discovery:** Each zone has a public route at `/zone/:id` that works without authentication. Admins can download zone QR SVGs from Zone Management.

## Build

```bash
npm run build
```
