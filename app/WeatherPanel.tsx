"use client";

import { CloudFog, Thermometer, Wind } from "lucide-react";
import { HYDROPHONES } from "@/lib/mock-data";
import { windDirText } from "@/lib/weather";
import type { WeatherInfo } from "@/lib/types";

export default function WeatherPanel({
  weather,
  loading,
}: {
  weather: WeatherInfo[] | null;
  loading: boolean;
}) {
  return (
    <div className="panel pointer-events-auto max-h-[70vh] w-60 overflow-y-auto rounded-xl p-3">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal">
        <CloudFog className="h-4 w-4" /> Погода по буям
      </div>
      <div className="space-y-2">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16 w-full" />)}
        {!loading &&
          weather?.map((w) => {
            const h = HYDROPHONES.find((x) => x.id === w.hydrophoneId)!;
            const foggy = w.visibilityKm < 1;
            return (
              <div key={w.hydrophoneId} className="rounded-lg border border-border bg-panel2 p-2 text-xs">
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-semibold">{h.name}</span>
                  {foggy && (
                    <span className="rounded bg-slate-500/30 px-1.5 py-0.5 text-[10px] text-slate-200">
                      туман
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-muted">
                  <span className="flex items-center gap-1">
                    <Thermometer className="h-3 w-3" /> {w.temperatureC}°C
                  </span>
                  <span className="flex items-center gap-1">
                    <Wind className="h-3 w-3" /> {w.windSpeedMs} м/с {windDirText(w.windDirectionDeg)}
                  </span>
                </div>
                <div className={`mt-1 ${foggy ? "text-amber-300" : "text-muted"}`}>
                  Видимость: {w.visibilityKm} км
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
