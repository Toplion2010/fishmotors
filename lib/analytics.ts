// Pure analytics helpers derived from alerts + sound events.
import { HYDROPHONES } from "./mock-data";
import type { Alert, SoundEvent } from "./types";

export function incidentsByHour(alerts: Alert[]): { hour: string; count: number }[] {
  const buckets = new Array(24).fill(0);
  for (const a of alerts) buckets[new Date(a.timestamp).getHours()]++;
  return buckets.map((count, h) => ({ hour: `${h}:00`, count }));
}

export function alertsTrend(alerts: Alert[], days = 30): { date: string; count: number }[] {
  const now = new Date();
  const map = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    map.set(d.toISOString().slice(0, 10), 0);
  }
  for (const a of alerts) {
    const key = a.timestamp.slice(0, 10);
    if (map.has(key)) map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].map(([date, count]) => ({ date: date.slice(5), count }));
}

export function topRiskyWindows(alerts: Alert[], top = 3): { label: string; count: number }[] {
  // 3-hour windows
  const windows = new Array(8).fill(0);
  for (const a of alerts) windows[Math.floor(new Date(a.timestamp).getHours() / 3)]++;
  return windows
    .map((count, i) => ({ label: `${i * 3}:00–${i * 3 + 3}:00`, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, top);
}

export function hydrophoneLeaderboard(
  alerts: Alert[],
  events: SoundEvent[]
): { id: string; name: string; detections: number; motorEvents: number; uptime: number }[] {
  return HYDROPHONES.map((h) => {
    const detections = alerts.filter((a) => a.hydrophoneIds.includes(h.id)).length;
    const motorEvents = events.filter((e) => e.hydrophoneId === h.id && e.soundClass === "motor").length;
    return {
      id: h.id,
      name: h.name,
      detections,
      motorEvents,
      uptime: Math.round(95 + ((h.lat * 100) % 5)),
    };
  }).sort((a, b) => b.detections - a.detections);
}

// Deterministic "fog frequency" per zone (% of nights with fog).
export function fogFrequency(): { id: string; name: string; pct: number }[] {
  return HYDROPHONES.map((h, i) => ({
    id: h.id,
    name: h.name,
    pct: 12 + ((i * 17 + Math.round(h.lng * 10)) % 38),
  })).sort((a, b) => b.pct - a.pct);
}

export interface RiskPrediction {
  level: "Высокий" | "Средний" | "Низкий";
  score: number; // 0-100
  peakWindow: string;
  color: string;
}

// Rule-based ML-style risk score for a hydrophone, given history.
export function riskForHydrophone(id: string, alerts: Alert[]): RiskPrediction {
  const own = alerts.filter((a) => a.hydrophoneIds.includes(id));
  const nightCount = own.filter((a) => {
    const h = new Date(a.timestamp).getHours();
    return h >= 0 && h <= 5;
  }).length;
  const raw = own.length * 4 + nightCount * 6;
  const score = Math.min(100, raw);
  const windows = topRiskyWindows(own.length ? own : alerts, 1);
  const peakWindow = windows[0]?.label ?? "2:00–4:00";
  if (score >= 60) return { level: "Высокий", score, peakWindow, color: "text-red-400" };
  if (score >= 30) return { level: "Средний", score, peakWindow, color: "text-amber-400" };
  return { level: "Низкий", score, peakWindow, color: "text-emerald-400" };
}

export function heatPoints(alerts: Alert[]): [number, number, number][] {
  return alerts.map((a) => [a.lat, a.lng, a.confidence]);
}
