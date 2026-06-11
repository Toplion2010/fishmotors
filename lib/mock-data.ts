// Mock data layer — used whenever Supabase is not configured (offline demo mode).
import type { Alert, AlertStatus, Hydrophone, SoundClass, SoundEvent } from "./types";

// The 8 hydrophones along the Mangystau coast (exact coordinates from the build plan).
export const HYDROPHONES: Hydrophone[] = [
  { id: "A1", name: "Буй А1", lat: 43.65, lng: 51.2 },
  { id: "A2", name: "Буй А2", lat: 43.75, lng: 51.05 },
  { id: "A3", name: "Буй А3", lat: 43.85, lng: 51.15 },
  { id: "A4", name: "Буй А4", lat: 43.95, lng: 51.3 },
  { id: "B1", name: "Буй Б1", lat: 44.05, lng: 51.1 },
  { id: "B2", name: "Буй Б2", lat: 44.15, lng: 51.25 },
  { id: "B3", name: "Буй Б3", lat: 44.25, lng: 51.05 },
  { id: "B4", name: "Буй Б4", lat: 44.35, lng: 51.2 },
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
    // pick 2-3 detecting hydrophones, biased toward Zone B (indices 4-7)
    const biasB = r() < 0.6;
    const pool = biasB ? HYDROPHONES.slice(3) : HYDROPHONES;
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
