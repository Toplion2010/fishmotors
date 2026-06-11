# FishMotors — 6-Hour Build Plan

> Hydrophone-based illegal fishing detection platform for the Caspian Sea (Mangystau region, Kazakhstan).

---

## 🎯 Product Vision

**FishMotors** is a real-time platform that uses underwater hydrophones to detect motor boats in restricted fishing zones. AI distinguishes engine noise from natural sea sounds, triangulates boat positions from multiple buoys, and alerts inspectors instantly.

**Three users:**
- 🧑‍✈️ **Inspectors** — see live alerts, dispatch patrols
- 🏛️ **Authorities** — view analytics, identify risk patterns
- 🎣 **Legal fishermen** — see safe/restricted zones with weather

---

## 🏗️ Tech Stack

| Layer | Tool |
|---|---|
| Frontend | Next.js 14 + TypeScript + Tailwind |
| Map | React Leaflet + OpenStreetMap |
| Database | Supabase (Postgres + Realtime) |
| Charts | Recharts |
| Icons | Lucide React |
| Weather API | Open-Meteo (free, no key) |
| Audio | Web Audio API |
| Deploy | Vercel |

---

## ⏱️ 6-Hour Timeline

### Hour 1 — Foundation (M1 + M2)
**Goal:** Project running locally + base map visible

- [ ] `npx create-next-app fishmotors --typescript --tailwind --app`
- [ ] Install dependencies (supabase, react-leaflet, recharts, lucide-react)
- [ ] Supabase project setup + schema (3 tables: hydrophones, sound_events, alerts)
- [ ] Seed 8 hydrophones around Aktau coast
- [ ] `.env.local` configured
- [ ] Main page (`/`) with full-screen Leaflet map of Caspian Sea
- [ ] All 8 hydrophones visible as colored circles
- [ ] Top bar with live clock + stats panel

**Checkpoint:** `npm run dev` shows map of Mangystau coast with 8 markers

---

### Hour 2 — Triangulation + Real-time (M3)
**Goal:** Boat positions calculated and shown on map

- [ ] Color animation: green → yellow → orange → red based on noise level
- [ ] Pulsing rings around active hydrophones
- [ ] Button "Показать позиции лодок" toggle
- [ ] Triangulation algorithm: when 2+ hydrophones detect motor → estimate boat GPS
- [ ] Display boat icon at calculated position with coordinates label
- [ ] Lines connecting detecting hydrophones to boat
- [ ] Support multiple simultaneous boats
- [ ] Supabase Realtime subscription for live updates

**Checkpoint:** Demo mode shows virtual boats being triangulated in real time

---

### Hour 3 — Weather Layer + AI Classification (M4 + M5)
**Goal:** Weather overlay works, AI distinguishes sounds

- [ ] Button "Погода" toggles weather layer
- [ ] Fetch Open-Meteo API for each hydrophone location
- [ ] Weather cards: temperature, wind speed/direction, visibility
- [ ] Fog overlay zones (translucent gray where visibility < 1km)
- [ ] `lib/sound-classifier.ts` using Web Audio API
- [ ] Frequency analysis distinguishes:
  - 🚤 Motor (50-300 Hz with harmonics)
  - 🌊 Waves (0.1-10 Hz broadband)
  - 🌧️ Rain (1-10 kHz white noise)
  - 🐟 Marine fauna (1-20 kHz tonal)
- [ ] Classification confidence shown per hydrophone
- [ ] Demo button "Симулировать звук" with preset samples

**Checkpoint:** Weather layer renders correctly + AI classifies test sounds

---

### Hour 4 — Alerts Log + Patrol Dispatch (M6)
**Goal:** Inspector workflow complete

- [ ] `/alerts` page with history table
- [ ] Columns: time, GPS, confidence, hydrophones, status, patrol
- [ ] Filters: date range, status (active/resolved/dispatched)
- [ ] Click row → detail modal with mini-map
- [ ] Button "Отправить патруль" → updates alert status
- [ ] Toast notifications for new alerts
- [ ] Real-time table updates
- [ ] Status badges with colors

**Checkpoint:** Can see alert history + dispatch patrols

---

### Hour 5 — Analytics Dashboard + ML Prediction (M7 + M8)
**Goal:** Insights page showing risk patterns

- [ ] `/analytics` page
- [ ] Heatmap of risky zones (Leaflet.heat)
- [ ] Bar chart: incidents by hour of day
- [ ] Line chart: alerts trend (30 days)
- [ ] Fog frequency map (which zones are foggy most often)
- [ ] Top risky time windows ("2:00-4:00 высокий риск")
- [ ] Hydrophone performance leaderboard
- [ ] Click hydrophone on main map → side panel:
  - Live waveform canvas
  - "Слушать буй" button (plays detected frequency)
  - ML risk prediction card
  - Battery %, signal, last ping
  - Last 10 sound events

**Checkpoint:** Analytics page tells a story with real demo data

---

### Hour 6 — Polish + Deploy (M9)
**Goal:** Production-ready demo

- [ ] Mobile responsive (test phone view)
- [ ] All UI text in Russian
- [ ] Loading skeletons everywhere
- [ ] Error boundaries
- [ ] Seed 50+ historical alerts for realistic analytics
- [ ] README.md with screenshots + architecture
- [ ] Deploy to Vercel
- [ ] Live URL in README
- [ ] Final test: all 4 pages work, demo mode runs smoothly
- [ ] Git commits clean

**Checkpoint:** Live URL works on phone + laptop. Demo runs end-to-end.

---

## 🎬 Demo Script for Judges (3 minutes)

**0:00–0:30 — Hook**
> "Каспий — 90% мирового осётра. Браконьеры выходят ночью когда инспекторов мало. Наша система слышит их даже в шторм."

**0:30–1:30 — Live map demo**
- Open main page → show real Caspian map with 8 hydrophones
- Click "Demo mode" → 2 boats spawn
- Show colors changing green → red as boat approaches
- Click "Показать позиции лодок" → triangulation appears
- "Two hydrophones heard the motor. We computed boat GPS in real time."

**1:30–2:15 — Weather + AI**
- Toggle weather layer → show fog zones
- "Foggy nights are when poachers operate. Our AI works regardless."
- Demo sound classifier → motor vs waves vs rain
- Show confidence %

**2:15–2:45 — Inspector workflow**
- `/alerts` page → live incoming alert
- Click "Отправить патруль" → status updates instantly across all devices

**2:45–3:00 — Analytics**
- `/analytics` → show heatmap
- "Most poaching: 2-4 AM, Zone B3. Our model predicts hotspots before they happen."
- Close: "FishMotors превращает Каспий из чёрного ящика в нервную систему."

---

## ⚠️ Risk Management

| Risk | Mitigation |
|---|---|
| Supabase setup blocks progress | Use mock data fallback in lib/supabase.ts |
| Leaflet SSR issues in Next.js | Dynamic import with `ssr: false` |
| Triangulation math is wrong | Simple weighted centroid is good enough for demo |
| AI classifier doesn't work on real audio | Rule-based + preset samples for demo |
| Run out of time | Skip M8 live audio — keep M1-M7 core |

---

## 🏆 Why FishMotors Wins

✅ **Real backend** — Supabase Postgres + Realtime  
✅ **Real Caspian data** — actual GPS coordinates of Mangystau coast  
✅ **Visualization** — map + heatmap + charts  
✅ **Working demo** — full scenario plays out live  
✅ **Economic impact** — quantifiable patrol efficiency gains  
✅ **Original concept** — no other team will have hydrophone triangulation  

---

## 📦 Deliverables

1. GitHub repo (public)
2. Live Vercel URL
3. README with setup instructions
4. 3-minute demo video (optional but strong)
5. Pitch deck (5-7 slides)
