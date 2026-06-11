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
  { id: "U1", name: "Урал-1", lat: 46.6, lng: 51.5 },
  { id: "U2", name: "Урал-2", lat: 46.58, lng: 51.72 },
  { id: "U3", name: "Урал-3", lat: 46.44, lng: 51.84 },
  { id: "U4", name: "Урал-4", lat: 46.3, lng: 51.95 },
  { id: "K1", name: "Кигач-1", lat: 45.85, lng: 49.45 },
  { id: "K2", name: "Кигач-2", lat: 45.78, lng: 49.55 },
  { id: "K3", name: "Кигач-3", lat: 45.9, lng: 49.6 },
  { id: "K4", name: "Кигач-4", lat: 45.75, lng: 49.3 },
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
