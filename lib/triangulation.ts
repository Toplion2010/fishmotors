// Boat-position estimation from hydrophone detections.
// Uses a weighted centroid (weight = acoustic intensity ≈ proximity) — simple and robust,
// which is plenty accurate for the demo per the build plan's risk note.
import type { Boat, Hydrophone } from "./types";

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export interface Detection {
  hydrophone: Hydrophone;
  intensity: number; // 0-1, higher = closer/louder
}

// Weighted centroid of the detecting hydrophones.
export function triangulate(detections: Detection[]): { lat: number; lng: number } | null {
  if (detections.length < 2) return null;
  const totalW = detections.reduce((s, d) => s + d.intensity, 0);
  if (totalW <= 0) return null;
  const lat = detections.reduce((s, d) => s + d.hydrophone.lat * d.intensity, 0) / totalW;
  const lng = detections.reduce((s, d) => s + d.hydrophone.lng * d.intensity, 0) / totalW;
  return { lat, lng };
}

// Confidence grows with the number of detectors and overall signal strength.
export function detectionConfidence(detections: Detection[]): number {
  const avg = detections.reduce((s, d) => s + d.intensity, 0) / Math.max(1, detections.length);
  const countFactor = Math.min(1, detections.length / 3);
  return Math.min(0.99, 0.45 + avg * 0.4 + countFactor * 0.15);
}

export function buildBoat(id: string, detections: Detection[], speedKn: number, headingDeg: number): Boat | null {
  const pos = triangulate(detections);
  if (!pos) return null;
  return {
    id,
    lat: pos.lat,
    lng: pos.lng,
    confidence: detectionConfidence(detections),
    detectedBy: detections.map((d) => d.hydrophone.id),
    speedKn,
    headingDeg,
  };
}
