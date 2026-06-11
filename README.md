# 🐟 FishMotors

**Платформа обнаружения незаконного промысла на Каспии с помощью гидрофонов**
Hydrophone-based illegal-fishing detection platform for the northern Caspian Sea (Atyrau region, Kazakhstan).

FishMotors uses a grid of underwater hydrophones to detect motor boats in restricted fishing
zones. A rule-based acoustic classifier distinguishes engine noise from natural sea sounds,
triangulates boat positions from multiple buoys, and alerts inspectors in real time — even in fog.

### 🔗 Live demo: **https://fishmotors.vercel.app**

---

## ✨ Features

| Page | What it does |
|---|---|
| **Карта** (`/`) | Full-screen Leaflet map of the northern Caspian (Ural-Caspian canal + Kigach) with 8 hydrophones. Live clock, system stats, demo mode that spawns virtual poacher boats, real-time triangulation with connector lines, weather overlay with fog zones, an acoustic sound-classifier, and a per-buoy detail panel (live waveform, "listen", ML risk, telemetry, recent events). |
| **Тревоги** (`/alerts`) | Alert history table with status/date filters, detail modal with mini-map, "Отправить патруль" dispatch workflow, live toast notifications, and real-time updates. |
| **Аналитика** (`/analytics`) | Risk heatmap, incidents-by-hour bar chart, 30-day trend line, top risky time windows, hydrophone leaderboard, and fog-frequency by zone. |

### Core capabilities
- 🚤 **Triangulation** — weighted-centroid boat-position estimate when 2+ buoys hear a motor.
- 🎧 **Acoustic AI** — rule-based frequency analysis: motor (50–300 Hz + harmonics), waves
  (0.1–10 Hz), rain (1–10 kHz broadband), marine fauna (1–20 kHz tonal), with confidence %.
- 🌫️ **Weather** — live Open-Meteo data per buoy + translucent fog zones where visibility < 1 km.
- 📊 **Analytics & ML risk** — surfaces "2:00–4:00, Zone B is highest risk"-style insights.

---

## 🏗️ Tech Stack

| Layer | Tool |
|---|---|
| Frontend | Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 |
| Map | React Leaflet + OpenStreetMap + leaflet.heat |
| Database | Supabase (Postgres + Realtime) — **optional**, with offline mock fallback |
| Charts | Recharts |
| Icons | Lucide React |
| Weather | Open-Meteo (free, no key) |
| Audio | Web Audio API |
| Deploy | Vercel |

---

## 🚀 Getting Started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

The app runs **fully offline out of the box** — when Supabase isn't configured it serves rich
mock data (8 hydrophones, ~55 historical alerts, acoustic events). No setup required for the demo.

### Going live with Supabase (optional)
1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. Put your project URL + **publishable (anon)** key in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   ```
4. Seed the buoys: `npm run seed`.

The data layer (`lib/supabase.ts`) auto-detects the real key and switches from mock to the live
backend with **no code changes** — every helper falls back to mock data if a query fails.

---

## 🗺️ Architecture

```
app/
  page.tsx            Main map (client) — dynamic-imports Map with ssr:false
  Map.tsx             Leaflet map: hydrophones, boats, connector lines, fog zones
  HydrophonePanel.tsx Per-buoy panel: waveform, listen, ML risk, telemetry, events
  WeatherPanel.tsx    Weather cards
  SoundSimulator.tsx  Acoustic classifier demo modal
  alerts/page.tsx     Alerts table + dispatch + toasts + realtime
  analytics/page.tsx  Charts + heatmap
  HeatMap.tsx         leaflet.heat risk heatmap
  NavBar.tsx, error.tsx, not-found.tsx
lib/
  supabase.ts         Client + config guard + data helpers (mock fallback gateway)
  mock-data.ts        8 hydrophones + alert/event generators
  triangulation.ts    Weighted-centroid boat positioning
  demo.ts             Virtual-boat simulation engine
  sound-classifier.ts Rule-based acoustic classification
  weather.ts          Open-Meteo fetch + fog zones
  analytics.ts        Charts + ML-style risk scoring
supabase/schema.sql   3 tables: hydrophones, sound_events, alerts
scripts/seed.mjs      Seeds the 8 buoys into Supabase
```

### Hydrophone grid (northern Caspian sturgeon zones)
**Урало-Каспийский канал** (русло Урала при впадении в Каспий, Атырауская обл.):
`Урал-1` (46.60, 51.50) · `Урал-2` (46.58, 51.72) · `Урал-3` (46.44, 51.84) · `Урал-4` (46.30, 51.95)
**Кигач** (рукав Волги, северо-западный Каспий):
`Кигач-1` (45.85, 49.45) · `Кигач-2` (45.78, 49.55) · `Кигач-3` (45.90, 49.60) · `Кигач-4` (45.75, 49.30)

---

## 📦 Deploy to Vercel

```bash
npm i -g vercel
vercel            # first run links/creates the project
vercel --prod     # production deploy
```

Set `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Vercel project env
(or skip them to ship in mock-demo mode). Live URL goes here once deployed.

---

_Built for the Caspian. FishMotors превращает Каспий из чёрного ящика в нервную систему._
