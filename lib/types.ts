// Shared domain types for FishMotors

export type SoundClass = "motor" | "waves" | "rain" | "fauna";

export interface Hydrophone {
  id: string;
  name: string; // Russian display name, e.g. "Буй А1"
  lat: number;
  lng: number;
  battery: number; // 0-100 %
  signal: number; // 0-100 %
  online: boolean;
  noiseLevel: number; // 0-1 current detected acoustic intensity
  detectingMotor: boolean; // true when a motor signature is currently heard
  lastPing: string; // ISO timestamp
}

export interface SoundEvent {
  id: string;
  hydrophoneId: string;
  timestamp: string; // ISO
  soundClass: SoundClass;
  confidence: number; // 0-1
  frequencyHz: number;
  intensity: number; // 0-1
}

export type AlertStatus = "active" | "dispatched" | "resolved";

export interface Alert {
  id: string;
  timestamp: string; // ISO
  lat: number;
  lng: number;
  confidence: number; // 0-1
  hydrophoneIds: string[];
  status: AlertStatus;
  patrol: string | null; // patrol unit name when dispatched
}

// A live (or simulated) boat position derived from triangulation.
export interface Boat {
  id: string;
  lat: number;
  lng: number;
  confidence: number; // 0-1
  detectedBy: string[]; // hydrophone ids
  speedKn: number;
  headingDeg: number;
  status?: "Разрешена" | "Активна" | "Патруль выслан"; // optional status when resolved
}

export interface WeatherInfo {
  hydrophoneId: string;
  temperatureC: number;
  windSpeedMs: number;
  windDirectionDeg: number;
  visibilityKm: number;
}

// Acoustic color states (drive marker colour)
export function noiseColor(noise: number): "green" | "yellow" | "orange" | "red" {
  if (noise < 0.25) return "green";
  if (noise < 0.5) return "yellow";
  if (noise < 0.75) return "orange";
  return "red";
}
