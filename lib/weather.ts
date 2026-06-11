// Weather layer — Open-Meteo (free, no API key). One batched request for all 8 buoys,
// with a deterministic mock fallback so the demo always shows data (incl. fog zones).
import { HYDROPHONES } from "./mock-data";
import type { WeatherInfo } from "./types";

export interface FogZone {
  id: string;
  center: [number, number];
  radiusDeg: number;
}

function mockWeather(): WeatherInfo[] {
  // Deterministic; buoys А3 and Б2 are foggy so the demo always renders fog zones.
  return HYDROPHONES.map((h, i) => {
    const foggy = h.id === "A3" || h.id === "B2";
    return {
      hydrophoneId: h.id,
      temperatureC: Math.round(14 + ((i * 13) % 9)),
      windSpeedMs: Math.round((3 + ((i * 7) % 11)) * 10) / 10,
      windDirectionDeg: (i * 47) % 360,
      visibilityKm: foggy ? 0.6 : Math.round((4 + ((i * 5) % 16)) * 10) / 10,
    };
  });
}

export async function fetchWeather(): Promise<WeatherInfo[]> {
  try {
    const lats = HYDROPHONES.map((h) => h.lat).join(",");
    const lngs = HYDROPHONES.map((h) => h.lng).join(",");
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
      `&current=temperature_2m,wind_speed_10m,wind_direction_10m&hourly=visibility&forecast_days=1`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`open-meteo ${res.status}`);
    const data = await res.json();
    const arr = Array.isArray(data) ? data : [data];
    return HYDROPHONES.map((h, i) => {
      const d = arr[i] ?? arr[0];
      const visM = d?.hourly?.visibility?.[0];
      return {
        hydrophoneId: h.id,
        temperatureC: Math.round(d?.current?.temperature_2m ?? 16),
        windSpeedMs: d?.current?.wind_speed_10m ?? 5,
        windDirectionDeg: d?.current?.wind_direction_10m ?? 0,
        visibilityKm: typeof visM === "number" ? Math.round((visM / 1000) * 10) / 10 : 10,
      };
    });
  } catch {
    return mockWeather();
  }
}

export function fogZonesFrom(weather: WeatherInfo[]): FogZone[] {
  return weather
    .filter((w) => w.visibilityKm < 1)
    .map((w) => {
      const h = HYDROPHONES.find((x) => x.id === w.hydrophoneId)!;
      return { id: `fog_${w.hydrophoneId}`, center: [h.lat, h.lng] as [number, number], radiusDeg: 0.08 };
    });
}

export function windDirText(deg: number): string {
  const dirs = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];
  return dirs[Math.round(deg / 45) % 8];
}
