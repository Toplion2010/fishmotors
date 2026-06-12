"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Anchor, Bell, CloudFog, Play, Radio, Ship, Square, Target, Volume2, Waves } from "lucide-react";
import { HYDROPHONES } from "@/lib/mock-data";
import { computeSim, createSimBoats, stepSimBoats, isBoatDetected, type SimBoat } from "@/lib/demo";
import { fetchWeather, fogZonesFrom, type FogZone } from "@/lib/weather";
import type { Boat, Hydrophone, WeatherInfo } from "@/lib/types";
import WeatherPanel from "./WeatherPanel";
import SoundSimulator from "./SoundSimulator";
import HydrophonePanel from "./HydrophonePanel";

const Map = dynamic(() => import("./Map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#07101f] text-muted">
      <div className="flex flex-col items-center gap-3">
        <Waves className="h-8 w-8 animate-pulse text-teal" />
        <span>Загрузка карты Каспия…</span>
      </div>
    </div>
  ),
});

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const days = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
  const months = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
  ];

  return (
    <div className="text-right tabular-nums">
      <div className="text-2xl font-semibold tracking-wide text-teal">
        {now ? now.toLocaleTimeString("ru-RU") : "--:--:--"}
      </div>
      <div className="text-xs text-muted">
        {now ? `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}` : "—"}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="panel flex items-center gap-3 rounded-lg p-3">
      <div className="rounded-md bg-panel2 p-2 text-teal">{icon}</div>
      <div>
        <div className="text-xs text-muted">{label}</div>
        <div className={`text-lg font-semibold ${accent ?? ""}`}>{value}</div>
      </div>
    </div>
  );
}

export default function Home() {
  const [hydrophones, setHydrophones] = useState<Hydrophone[]>(() => HYDROPHONES.map((h) => ({ ...h })));
  const [boats, setBoats] = useState<Boat[]>([]);
  const [demoOn, setDemoOn] = useState(false);
  const [showBoats, setShowBoats] = useState(true);
  const simBoatsRef = useRef<SimBoat[]>([]);

  const [showWeather, setShowWeather] = useState(false);
  const [weather, setWeather] = useState<WeatherInfo[] | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [fogZones, setFogZones] = useState<FogZone[]>([]);
  const [soundOpen, setSoundOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedBoatId, setSelectedBoatId] = useState<string | null>(null);
  const [resolvedBoatIds, setResolvedBoatIds] = useState<Set<string>>(new Set());
  const selectedHydrophone = hydrophones.find((h) => h.id === selectedId) ?? null;
  const selectedBoat = boats.find((b) => b.id === selectedBoatId) ?? null;

  // Demo simulation loop
  useEffect(() => {
    if (!demoOn) {
      simBoatsRef.current = [];
      setHydrophones(HYDROPHONES.map((h) => ({ ...h })));
      setBoats([]);
      setResolvedBoatIds(new Set());
      return;
    }
    simBoatsRef.current = [];
    const tick = () => {
      simBoatsRef.current = stepSimBoats(simBoatsRef.current);
      // Filter out boats that are not detected by any hydrophone and resolved boats
      simBoatsRef.current = simBoatsRef.current.filter((b) => isBoatDetected(b, HYDROPHONES) && !resolvedBoatIds.has(b.id));
      const { hydrophones: hp, boats: bs } = computeSim(HYDROPHONES, simBoatsRef.current);
      setHydrophones(hp);
      setBoats(bs.filter(b => !resolvedBoatIds.has(b.id)));
    };
    tick();
    const t = setInterval(tick, 100);
    return () => clearInterval(t);
  }, [demoOn, resolvedBoatIds]);

  const spawnBoat = useCallback(() => {
    simBoatsRef.current = [...simBoatsRef.current, ...createSimBoats(1)];
  }, []);

  // Load weather on first toggle-on
  useEffect(() => {
    if (!showWeather || weather) return;
    setWeatherLoading(true);
    fetchWeather()
      .then((w) => {
        setWeather(w);
        setFogZones(fogZonesFrom(w));
      })
      .finally(() => setWeatherLoading(false));
  }, [showWeather, weather]);

  const activeAlerts = boats.filter((b) => b.confidence >= 0.7).length;

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <div className="absolute inset-0">
        <Map
          hydrophones={hydrophones}
          boats={boats}
          showBoats={showBoats}
          fogZones={showWeather ? fogZones : []}
          selectedId={selectedId}
          onSelectHydrophone={(id) => setSelectedId((cur) => (cur === id ? null : id))}
          onSelectBoat={(id) => setSelectedBoatId(id)}
        />
      </div>

      {/* Top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex items-start justify-between gap-4 p-4">
        <div className="panel pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-2.5">
          <div className="rounded-lg bg-teal/15 p-2 text-teal">
            <Anchor className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-wide">
              Fish<span className="text-teal">Motors</span>
            </div>
            <div className="text-[11px] text-muted">Мониторинг Каспия · Атырау</div>
          </div>
          <nav className="ml-4 hidden gap-1 sm:flex">
            <Link href="/" className="btn btn-active rounded-md px-3 py-1.5 text-sm">Карта</Link>
            <Link href="/alerts" className="btn rounded-md px-3 py-1.5 text-sm">Тревоги</Link>
            <Link href="/analytics" className="btn rounded-md px-3 py-1.5 text-sm">Аналитика</Link>
          </nav>
        </div>

        <div className="panel pointer-events-auto rounded-xl px-4 py-2">
          <Clock />
        </div>
      </header>

      {/* Hydrophone detail side panel (replaces stats panel when a buoy is selected) */}
      {selectedHydrophone && (
        <HydrophonePanel hydrophone={selectedHydrophone} onClose={() => setSelectedId(null)} />
      )}

      {/* Right stats panel */}
      <aside
        className={`pointer-events-none absolute right-4 top-24 z-[1000] w-64 space-y-3 ${
          selectedHydrophone ? "hidden" : ""
        }`}
      >
        <div className="pointer-events-auto space-y-3">
          <StatCard icon={<Radio className="h-5 w-5" />} label="Гидрофоны" value={`${hydrophones.length} / 8`} />
          <StatCard
            icon={<Bell className="h-5 w-5" />}
            label="Активные тревоги"
            value={activeAlerts}
            accent={activeAlerts > 0 ? "text-red-400" : "text-foreground"}
          />
          <StatCard
            icon={<Ship className="h-5 w-5" />}
            label="Обнаружено лодок"
            value={boats.length}
            accent={boats.length > 0 ? "text-orange-400" : "text-foreground"}
          />
          <div className="panel flex items-center gap-3 rounded-lg p-3">
            <div className="rounded-md bg-panel2 p-2 text-green-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-muted">Статус системы</div>
              <div className="flex items-center gap-1.5 text-lg font-semibold text-green-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> В сети
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Left weather panel */}
      {showWeather && (
        <aside className="pointer-events-none absolute left-4 top-24 z-[1000]">
          <WeatherPanel weather={weather} loading={weatherLoading} />
        </aside>
      )}

      {/* Bottom control bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[1000] flex justify-center px-4">
        <div className="panel pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl px-3 py-2">
          <button
            onClick={() => setDemoOn((v) => !v)}
            className={`btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${demoOn ? "btn-active" : ""}`}
          >
            {demoOn ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {demoOn ? "Остановить демо" : "Демо-режим"}
          </button>
          <button
            onClick={() => setShowBoats((v) => !v)}
            className={`btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${showBoats ? "btn-active" : ""}`}
          >
            <Target className="h-4 w-4" />
            Показать позиции лодок
          </button>
          <button
            onClick={spawnBoat}
            disabled={!demoOn}
            className="btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            <Ship className="h-4 w-4" />
            Добавить лодку
          </button>
          <div className="mx-1 hidden h-6 w-px bg-border sm:block" />
          <button
            onClick={() => setShowWeather((v) => !v)}
            className={`btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${showWeather ? "btn-active" : ""}`}
          >
            <CloudFog className="h-4 w-4" />
            Погода
          </button>
          <button
            onClick={() => setSoundOpen(true)}
            className="btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
          >
            <Volume2 className="h-4 w-4" />
            Симулировать звук
          </button>
        </div>
      </div>

      {soundOpen && <SoundSimulator onClose={() => setSoundOpen(false)} />}

      {selectedBoat && (
        <div className="pointer-events-auto fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-4">
          <div className="panel rounded-xl p-6 max-w-sm w-full">
            <h2 className="text-lg font-bold mb-4">Обнаруженная лодка</h2>
            <div className="mb-6 text-sm text-muted space-y-1">
              <div>Позиция: {selectedBoat.lat.toFixed(4)}, {selectedBoat.lng.toFixed(4)}</div>
              <div>Уверенность: {(selectedBoat.confidence * 100).toFixed(0)}%</div>
              <div>Скорость: {selectedBoat.speedKn} узлов</div>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setResolvedBoatIds(prev => new Set([...prev, selectedBoat.id]));
                  simBoatsRef.current = simBoatsRef.current.filter(b => b.id !== selectedBoat.id);
                  setBoats(boats.filter(b => b.id !== selectedBoat.id));
                  setSelectedBoatId(null);
                }}
                className="w-full btn btn-primary rounded-lg px-4 py-2 text-sm font-medium bg-green-600 hover:bg-green-700"
              >
                ✓ Разрешена
              </button>
              <button
                onClick={() => {
                  setResolvedBoatIds(prev => new Set([...prev, selectedBoat.id]));
                  simBoatsRef.current = simBoatsRef.current.filter(b => b.id !== selectedBoat.id);
                  setBoats(boats.filter(b => b.id !== selectedBoat.id));
                  setSelectedBoatId(null);
                }}
                className="w-full btn btn-primary rounded-lg px-4 py-2 text-sm font-medium bg-orange-600 hover:bg-orange-700"
              >
                ⚠ Активна
              </button>
              <button
                onClick={() => {
                  setResolvedBoatIds(prev => new Set([...prev, selectedBoat.id]));
                  simBoatsRef.current = simBoatsRef.current.filter(b => b.id !== selectedBoat.id);
                  setBoats(boats.filter(b => b.id !== selectedBoat.id));
                  setSelectedBoatId(null);
                }}
                className="w-full btn btn-primary rounded-lg px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700"
              >
                🚨 Патруль выслан
              </button>
              <button
                onClick={() => setSelectedBoatId(null)}
                className="w-full btn rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-panel2"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
