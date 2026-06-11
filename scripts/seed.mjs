// Seed script — inserts the 8 hydrophones into Supabase.
// Usage: node scripts/seed.mjs   (reads NEXT_PUBLIC_SUPABASE_* from .env.local)
// No-ops gracefully when Supabase is not configured.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  try {
    const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) process.env[m[1]] = m[2];
    }
  } catch {
    // no .env.local — rely on process env
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key || key.startsWith("REPLACE")) {
  console.log("⚠️  Supabase not configured (placeholder key). App runs in mock mode — nothing to seed.");
  process.exit(0);
}

const HYDROPHONES = [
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
  battery: 72 + ((i * 7) % 27),
  signal: 80 + ((i * 5) % 19),
  online: true,
}));

const supabase = createClient(url, key);

const { error } = await supabase.from("hydrophones").upsert(HYDROPHONES, { onConflict: "id" });
if (error) {
  console.error("❌ Seed failed:", error.message);
  process.exit(1);
}
console.log(`✅ Seeded ${HYDROPHONES.length} hydrophones.`);
