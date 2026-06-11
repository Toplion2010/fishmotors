"use client";

import { useState } from "react";
import { Volume2, X } from "lucide-react";
import { HYDROPHONES } from "@/lib/mock-data";
import { PRESETS, classifyPreset, type ClassResult } from "@/lib/sound-classifier";
import type { SoundClass } from "@/lib/types";

const CLASS_META: Record<SoundClass, { label: string; emoji: string; color: string }> = {
  motor: { label: "Мотор лодки", emoji: "🚤", color: "text-red-400" },
  waves: { label: "Волны", emoji: "🌊", color: "text-sky-400" },
  rain: { label: "Дождь", emoji: "🌧️", color: "text-blue-300" },
  fauna: { label: "Морская фауна", emoji: "🐟", color: "text-emerald-400" },
};

export default function SoundSimulator({ onClose }: { onClose: () => void }) {
  const [played, setPlayed] = useState<SoundClass | null>(null);
  const [result, setResult] = useState<ClassResult | null>(null);

  function simulate(preset: SoundClass) {
    setPlayed(preset);
    setResult(classifyPreset(preset));
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4">
      <div className="panel w-full max-w-lg rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-teal">
            <Volume2 className="h-5 w-5" /> Симулировать звук
          </h2>
          <button onClick={onClose} className="btn rounded-md p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-3 text-xs text-muted">
          Выберите образец — ИИ-классификатор проанализирует частотный спектр и определит источник звука.
        </p>

        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => simulate(p.key)}
              className={`btn flex items-center gap-2 rounded-lg px-3 py-3 text-sm ${played === p.key ? "btn-active" : ""}`}
            >
              <span className="text-xl">{p.emoji}</span> {p.label}
            </button>
          ))}
        </div>

        {result && played && (
          <div className="mt-4 rounded-xl border border-border bg-panel2 p-4">
            <div className="mb-2 text-xs uppercase tracking-wide text-muted">Результат классификации</div>
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-2 text-xl font-bold ${CLASS_META[result.soundClass].color}`}>
                <span className="text-2xl">{CLASS_META[result.soundClass].emoji}</span>
                {CLASS_META[result.soundClass].label}
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-teal">{(result.confidence * 100).toFixed(0)}%</div>
                <div className="text-[10px] text-muted">уверенность</div>
              </div>
            </div>
            <div className="mt-1 text-xs text-muted">Доминирующая частота: {result.dominantHz} Гц</div>

            {/* per-class score bars */}
            <div className="mt-3 space-y-1.5">
              {(Object.keys(result.scores) as SoundClass[]).map((k) => {
                const total = Object.values(result.scores).reduce((a, b) => a + b, 0) || 1;
                const pct = (result.scores[k] / total) * 100;
                return (
                  <div key={k} className="flex items-center gap-2 text-xs">
                    <span className="w-28 text-muted">
                      {CLASS_META[k].emoji} {CLASS_META[k].label}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#0a1628]">
                      <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-9 text-right tabular-nums text-muted">{pct.toFixed(0)}%</span>
                  </div>
                );
              })}
            </div>

            {result.soundClass === "motor" && (
              <div className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">
                ⚠️ Обнаружен мотор лодки — потенциальное нарушение. Запущена триангуляция позиции.
              </div>
            )}

            {/* per-hydrophone confidence */}
            <div className="mt-3 text-[10px] uppercase tracking-wide text-muted">Уверенность по буям</div>
            <div className="mt-1 grid grid-cols-4 gap-1.5">
              {HYDROPHONES.map((h, i) => {
                const conf = Math.max(0.4, result.confidence * (0.82 + ((i * 0.04) % 0.18)));
                return (
                  <div key={h.id} className="rounded border border-border bg-[#0a1628] px-1.5 py-1 text-center">
                    <div className="text-[10px] text-muted">{h.name.replace("Буй ", "")}</div>
                    <div className="text-xs font-semibold text-teal">{(conf * 100).toFixed(0)}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
