// Supabase client + offline mock fallback gateway.
// When the anon key is missing/placeholder, every data helper falls back to lib/mock-data,
// so the whole app builds and runs offline. Drop in a real key + run supabase/schema.sql
// and it switches to the live backend with no other code changes.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { HYDROPHONES, generateAlerts, generateSoundEvents } from "./mock-data";
import type { Alert, Hydrophone, SoundEvent } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured: boolean =
  !!url && !!key && !key.startsWith("REPLACE") && key.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, key as string)
  : null;

// --- Data access helpers (real backend when configured, mock otherwise) ---

export async function fetchHydrophones(): Promise<Hydrophone[]> {
  if (supabase) {
    const { data, error } = await supabase.from("hydrophones").select("*");
    if (!error && data && data.length) {
      return data.map((d): Hydrophone => ({
        id: d.id,
        name: d.name,
        lat: d.lat,
        lng: d.lng,
        battery: d.battery ?? 90,
        signal: d.signal ?? 90,
        online: d.online ?? true,
        noiseLevel: 0,
        detectingMotor: false,
        lastPing: d.last_ping ?? new Date().toISOString(),
      }));
    }
  }
  return HYDROPHONES.map((h) => ({ ...h }));
}

export async function fetchAlerts(): Promise<Alert[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("alerts")
      .select("*")
      .order("timestamp", { ascending: false });
    if (!error && data && data.length) {
      return data.map((d): Alert => ({
        id: d.id,
        timestamp: d.timestamp,
        lat: d.lat,
        lng: d.lng,
        confidence: d.confidence,
        hydrophoneIds: d.hydrophone_ids ?? [],
        status: d.status,
        patrol: d.patrol ?? null,
      }));
    }
  }
  return generateAlerts();
}

// Subscribe to live alert changes. Returns an unsubscribe fn.
// No-ops (returns a cleanup that does nothing) when Supabase isn't configured —
// callers fall back to their own simulated interval for "live" updates.
export function subscribeAlerts(onChange: () => void): () => void {
  if (!supabase) return () => {};
  const channel = supabase
    .channel("alerts-realtime")
    .on("postgres_changes", { event: "*", schema: "public", table: "alerts" }, onChange)
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export async function fetchSoundEvents(): Promise<SoundEvent[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("sound_events")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(200);
    if (!error && data && data.length) {
      return data.map((d): SoundEvent => ({
        id: d.id,
        hydrophoneId: d.hydrophone_id,
        timestamp: d.timestamp,
        soundClass: d.sound_class,
        confidence: d.confidence,
        frequencyHz: d.frequency_hz,
        intensity: d.intensity,
      }));
    }
  }
  return generateSoundEvents();
}
