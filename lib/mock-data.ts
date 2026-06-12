// Mock data layer — used whenever Supabase is not configured (offline demo mode).
import type { Alert, AlertStatus, Hydrophone, SoundClass, SoundEvent } from "./types";

// The 8 hydrophones in the northern Caspian sturgeon-poaching zones (open water):
//   У1–У4 — Урало-Каспийский канал (русло Урала при впадении в Каспий, Атырауская обл.)
//   К1–К4 — река Кигач (рукав Волги) при впадении в северо-западный Каспий
export const HYDROPHONES: Hydrophone[] = [
  { id: "U1", name: "Урал-1", lat: 46.6, lng: 51.5 },
  { id: "U2", name: "Урал-2", lat: 46.58, lng: 51.72 },
  { id: "U3", name: "Урал-3", lat: 46.44, lng: 51.84 },
  { id: "U4", name: "Урал-4", lat: 46.3, lng: 51.95 },
  { id: "K1", name: "Кигач-1", lat: 45.85, lng: 49.45 },
  { id: "K2", name: "Кигач-2", lat: 45.78, lng: 49.55 },
  { id: "K3", name: "Кигач-3", lat: 45.9, lng: 49.6 },
  { id: "K4", name: "Кигач-4", lat: 45.75, lng: 49.3 },
  { id: "V1", name: "Волга-1", lat: 46.15, lng: 50.0 },
  { id: "V2", name: "Волга-2", lat: 46.35, lng: 50.45 },
  { id: "C1", name: "Каспий-1", lat: 45.95, lng: 50.8 },
  { id: "C2", name: "Каспий-2", lat: 46.25, lng: 51.15 },
  { id: "U5", name: "Урал-5", lat: 46.65, lng: 51.35 },
  { id: "U6", name: "Урал-6", lat: 46.52, lng: 51.68 },
  { id: "K5", name: "Кигач-5", lat: 45.8, lng: 49.4 },
  { id: "K6", name: "Кигач-6", lat: 45.95, lng: 49.5 },
  { id: "V3", name: "Волга-3", lat: 46.0, lng: 50.3 },
  { id: "V4", name: "Волга-4", lat: 46.4, lng: 50.6 },
  { id: "C3", name: "Каспий-3", lat: 46.1, lng: 50.6 },
  { id: "C4", name: "Каспий-4", lat: 46.3, lng: 50.9 },
  { id: "N1", name: "Север-1", lat: 46.7, lng: 50.2 },
  { id: "N2", name: "Север-2", lat: 46.75, lng: 50.5 },
  { id: "S1", name: "Юг-1", lat: 45.6, lng: 50.0 },
  { id: "S2", name: "Юг-2", lat: 45.65, lng: 50.4 },
].map((h, i) => ({
  ...h,
  battery: 72 + ((i * 7) % 27), // 72-98, stable per buoy
  signal: 80 + ((i * 5) % 19), // 80-98
  online: true,
  noiseLevel: 0,
  detectingMotor: false,
  lastPing: new Date().toISOString(),
}));

export const PATROLS = ["Патруль-1 «Тюлень»", "Патруль-2 «Осётр»", "Патруль-3 «Каспий»"];

const SOUND_CLASSES: SoundClass[] = ["motor", "waves", "rain", "fauna"];

// Deterministic-ish pseudo random so server/client can align when seeded the same way.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function freqForClass(c: SoundClass, r: () => number): number {
  switch (c) {
    case "motor":
      return Math.round(50 + r() * 250); // 50-300 Hz
    case "waves":
      return Math.round(1 + r() * 9); // 0.1-10 Hz band
    case "rain":
      return Math.round(1000 + r() * 9000); // 1-10 kHz
    case "fauna":
      return Math.round(1000 + r() * 19000); // 1-20 kHz
  }
}

export function generateSoundEvents(count = 80, seed = 42): SoundEvent[] {
  const r = mulberry32(seed);
  const now = Date.now();
  const events: SoundEvent[] = [];
  for (let i = 0; i < count; i++) {
    const h = HYDROPHONES[Math.floor(r() * HYDROPHONES.length)];
    const cls = SOUND_CLASSES[Math.floor(r() * SOUND_CLASSES.length)];
    events.push({
      id: `evt_${i}`,
      hydrophoneId: h.id,
      timestamp: new Date(now - Math.floor(r() * 1000 * 60 * 60 * 24 * 7)).toISOString(),
      soundClass: cls,
      confidence: 0.55 + r() * 0.44,
      frequencyHz: freqForClass(cls, r),
      intensity: 0.2 + r() * 0.8,
    });
  }
  return events.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}

// Poaching skews toward night hours (2:00–4:00) and Zone B — gives analytics a story.
const NIGHT_WEIGHTED_HOURS = [2, 3, 2, 3, 4, 1, 0, 23, 22, 3, 2, 4, 3, 2, 21, 1];

export function generateAlerts(count = 55, seed = 7): Alert[] {
  const r = mulberry32(seed);
  const now = Date.now();
  const statuses: AlertStatus[] = ["active", "dispatched", "resolved", "resolved", "resolved"];
  const alerts: Alert[] = [];
  for (let i = 0; i < count; i++) {
    // pick 2-3 detecting hydrophones from ONE cluster (Урал 0-3 / Кигач 4-7),
    // biased toward the Kigach zone, so the triangulated alert sits near real buoys.
    const pool = r() < 0.6 ? HYDROPHONES.slice(4) : HYDROPHONES.slice(0, 4);
    const k = r() < 0.4 ? 3 : 2;
    const picked = [...pool].sort(() => r() - 0.5).slice(0, k);
    const lat = picked.reduce((s, h) => s + h.lat, 0) / picked.length + (r() - 0.5) * 0.05;
    const lng = picked.reduce((s, h) => s + h.lng, 0) / picked.length + (r() - 0.5) * 0.05;

    const daysAgo = Math.floor(r() * 30);
    const hour = NIGHT_WEIGHTED_HOURS[Math.floor(r() * NIGHT_WEIGHTED_HOURS.length)];
    const d = new Date(now - daysAgo * 86400000);
    d.setHours(hour, Math.floor(r() * 60), 0, 0);

    const status = i < 2 ? "active" : statuses[Math.floor(r() * statuses.length)];
    alerts.push({
      id: `alert_${i}`,
      timestamp: d.toISOString(),
      lat,
      lng,
      confidence: 0.6 + r() * 0.39,
      hydrophoneIds: picked.map((h) => h.id),
      status,
      patrol: status === "dispatched" || status === "resolved" ? PATROLS[Math.floor(r() * PATROLS.length)] : null,
    });
  }
  return alerts.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}
