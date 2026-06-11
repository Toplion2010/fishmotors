"use client";

import { useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { BatteryMedium, Radio, Signal, Volume2, X } from "lucide-react";
import { fetchAlerts } from "@/lib/supabase";
import { generateSoundEvents } from "@/lib/mock-data";
import { riskForHydrophone, type RiskPrediction } from "@/lib/analytics";
import type { Alert, Hydrophone, SoundClass } from "@/lib/types";

const CLASS_EMOJI: Record<SoundClass, string> = { motor: "🚤", waves: "🌊", rain: "🌧️", fauna: "🐟" };
const CLASS_LABEL: Record<SoundClass, string> = {
  motor: "Мотор",
  waves: "Волны",
  rain: "Дождь",
  fauna: "Фауна",
};

function Waveform({ amplitude, color }: { amplitude: number; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const base = Math.sin(x * 0.08 + t) * 0.6 + Math.sin(x * 0.21 + t * 1.7) * 0.4;
        const noise = (Math.random() - 0.5) * amplitude * 0.5;
        const y = h / 2 + (base * amplitude + noise) * (h / 2.4);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      t += 0.12;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [amplitude, color]);
  return <canvas ref={ref} width={260} height={70} className="w-full rounded-lg bg-[#07101f]" />;
}

export default function HydrophonePanel({
  hydrophone,
  onClose,
}: {
  hydrophone: Hydrophone;
  onClose: () => void;
}) {
  const [risk, setRisk] = useState<RiskPrediction | null>(null);
  const [events] = useState(() =>
    generateSoundEvents(120).filter((e) => e.hydrophoneId === hydrophone.id).slice(0, 10)
  );

  useEffect(() => {
    let active = true;
    fetchAlerts().then((a: Alert[]) => {
      if (active) setRisk(riskForHydrophone(hydrophone.id, a));
    });
    return () => {
      active = false;
    };
  }, [hydrophone.id]);

  // Play the detected dominant frequency (Web Audio) — "Слушать буй".
  function listen() {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 90 + hydrophone.noiseLevel * 180; // motor-band tone
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.7);
      osc.onended = () => ctx.close();
    } catch {
      /* audio unavailable */
    }
  }

  const waveColor = hydrophone.noiseLevel > 0.5 ? "#ef4444" : "#2dd4bf";

  return (
    <aside className="pointer-events-auto absolute right-4 top-24 z-[1500] max-h-[78vh] w-72 overflow-y-auto">
      <div className="panel rounded-xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold">
            <Radio className="h-5 w-5 text-teal" /> {hydrophone.name}
          </div>
          <button onClick={onClose} className="btn rounded-md p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mb-3 text-xs text-muted tabular-nums">
          {hydrophone.lat.toFixed(4)}, {hydrophone.lng.toFixed(4)}
        </div>

        {/* Live waveform */}
        <div className="mb-1 text-[10px] uppercase tracking-wide text-muted">Сигнал в реальном времени</div>
        <Waveform amplitude={Math.max(0.15, hydrophone.noiseLevel)} color={waveColor} />
        <button
          onClick={listen}
          className="btn mt-2 flex w-full items-center justify-center gap-2 rounded-md py-2 text-sm font-medium"
        >
          <Volume2 className="h-4 w-4" /> Слушать буй
        </button>

        {/* ML risk */}
        {risk && (
          <div className="mt-3 rounded-lg border border-border bg-panel2 p-3">
            <div className="text-[10px] uppercase tracking-wide text-muted">ML-прогноз риска</div>
            <div className="flex items-center justify-between">
              <span className={`text-lg font-bold ${risk.color}`}>{risk.level}</span>
              <span className="text-sm text-muted">{risk.score}/100</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#07101f]">
              <div
                className="h-full rounded-full"
                style={{ width: `${risk.score}%`, background: "currentColor" }}
              />
            </div>
            <div className="mt-1 text-xs text-muted">Пик риска: {risk.peakWindow}</div>
          </div>
        )}

        {/* Telemetry */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-panel2 p-2">
            <BatteryMedium className="mx-auto h-4 w-4 text-emerald-400" />
            <div className="mt-1 font-semibold">{hydrophone.battery}%</div>
            <div className="text-[10px] text-muted">Заряд</div>
          </div>
          <div className="rounded-lg bg-panel2 p-2">
            <Signal className="mx-auto h-4 w-4 text-teal" />
            <div className="mt-1 font-semibold">{hydrophone.signal}%</div>
            <div className="text-[10px] text-muted">Сигнал</div>
          </div>
          <div className="rounded-lg bg-panel2 p-2">
            <Radio className="mx-auto h-4 w-4 text-sky-400" />
            <div className="mt-1 font-semibold">
              {formatDistanceToNow(new Date(hydrophone.lastPing), { locale: ru, addSuffix: false })}
            </div>
            <div className="text-[10px] text-muted">Пинг</div>
          </div>
        </div>

        {/* Recent events */}
        <div className="mt-3 text-[10px] uppercase tracking-wide text-muted">Последние события</div>
        <ul className="mt-1 space-y-1">
          {events.map((e) => (
            <li key={e.id} className="flex items-center justify-between rounded bg-panel2 px-2 py-1 text-xs">
              <span>
                {CLASS_EMOJI[e.soundClass]} {CLASS_LABEL[e.soundClass]}
              </span>
              <span className="text-muted">{e.frequencyHz} Гц</span>
              <span className="text-teal">{(e.confidence * 100).toFixed(0)}%</span>
            </li>
          ))}
          {events.length === 0 && <li className="px-2 py-1 text-xs text-muted">Нет недавних событий</li>}
        </ul>
      </div>
    </aside>
  );
}
