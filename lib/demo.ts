// Demo simulation engine — spawns virtual poacher boats, moves them, and computes
// per-hydrophone acoustic intensity so markers light up and triangulation can run.
import { buildBoat, haversineKm, type Detection } from "./triangulation";
import type { Boat, Hydrophone } from "./types";

export interface SimBoat {
  id: string;
  lat: number;
  lng: number;
  vLat: number; // deg per tick
  vLng: number;
  speedKn: number;
}

const BOUNDS = { minLat: 45.6, maxLat: 46.7, minLng: 49.1, maxLng: 52.05 };
const DETECT_RANGE_KM = 80; // max distance a hydrophone can hear a motor
const DETECT_THRESHOLD = 0.05; // intensity above which a motor is "detected"

export function createSimBoats(count: number): SimBoat[] {
  const boats: SimBoat[] = [];
  for (let i = 0; i < count; i++) {
    const heading = Math.random() * Math.PI * 2;
    const speed = 0.008 + Math.random() * 0.012;
    boats.push({
      id: `boat_${Date.now()}_${i}`,
      lat: BOUNDS.minLat + Math.random() * (BOUNDS.maxLat - BOUNDS.minLat),
      lng: BOUNDS.minLng + Math.random() * (BOUNDS.maxLng - BOUNDS.minLng),
      vLat: Math.sin(heading) * speed,
      vLng: Math.cos(heading) * speed,
      speedKn: Math.round(30 + Math.random() * 60),
    });
  }
  return boats;
}

export function stepSimBoats(boats: SimBoat[]): SimBoat[] {
  return boats.map((b) => {
    let { lat, lng, vLat, vLng } = b;
    lat += vLat;
    lng += vLng;

    // Randomly change direction and speed (10% chance each tick)
    if (Math.random() < 0.1) {
      const newHeading = Math.random() * Math.PI * 2;
      const newSpeed = 0.004 + Math.random() * 0.012;
      vLat = Math.sin(newHeading) * newSpeed;
      vLng = Math.cos(newHeading) * newSpeed;
    }

    if (lat < BOUNDS.minLat || lat > BOUNDS.maxLat) vLat = -vLat;
    if (lng < BOUNDS.minLng || lng > BOUNDS.maxLng) vLng = -vLng;
    lat = Math.max(BOUNDS.minLat, Math.min(BOUNDS.maxLat, lat));
    lng = Math.max(BOUNDS.minLng, Math.min(BOUNDS.maxLng, lng));
    return { ...b, lat, lng, vLat, vLng };
  });
}

export function isBoatDetected(boat: SimBoat, hydrophones: Hydrophone[]): boolean {
  return hydrophones.some((h) => haversineKm(h.lat, h.lng, boat.lat, boat.lng) <= DETECT_RANGE_KM);
}

// Acoustic intensity heard by a hydrophone from a boat (gaussian distance falloff).
function intensityFromBoat(h: Hydrophone, b: SimBoat): number {
  const d = haversineKm(h.lat, h.lng, b.lat, b.lng);
  if (d > DETECT_RANGE_KM) return 0;
  const scale = DETECT_RANGE_KM / 2.2;
  return Math.exp(-((d / scale) ** 2));
}

export interface SimResult {
  hydrophones: Hydrophone[];
  boats: Boat[];
}

// Update hydrophone noise levels from current boats and triangulate detected boats.
export function computeSim(baseHydrophones: Hydrophone[], simBoats: SimBoat[]): SimResult {
  const hydrophones = baseHydrophones.map((h) => {
    let noise = 0.02 + Math.random() * 0.04; // ambient sea noise
    for (const b of simBoats) noise = Math.max(noise, intensityFromBoat(h, b));
    return { ...h, noiseLevel: Math.min(1, noise), detectingMotor: noise >= DETECT_THRESHOLD };
  });

  const boats: Boat[] = [];
  for (const sb of simBoats) {
    const detections: Detection[] = [];
    for (const h of hydrophones) {
      const intensity = intensityFromBoat(h, sb);
      if (intensity >= DETECT_THRESHOLD) detections.push({ hydrophone: h, intensity });
    }
    const heading = (Math.atan2(sb.vLng, sb.vLat) * 180) / Math.PI;
    const boat = buildBoat(sb.id, detections, sb.speedKn, (heading + 360) % 360);
    if (boat) boats.push(boat);
  }

  return { hydrophones, boats };
}
