"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CloudFog, Clock, Flame, TrendingUp, Trophy } from "lucide-react";
import NavBar from "../NavBar";
import { fetchAlerts, fetchSoundEvents } from "@/lib/supabase";
import {
  alertsTrend,
  fogFrequency,
  heatPoints,
  hydrophoneLeaderboard,
  incidentsByHour,
  topRiskyWindows,
} from "@/lib/analytics";
import type { Alert, SoundEvent } from "@/lib/types";

const HeatMap = dynamic(() => import("../HeatMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full skeleton" />,
});

function Card({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`panel rounded-xl p-4 ${className}`}>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-teal">
        {icon} {title}
      </div>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<SoundEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchAlerts(), fetchSoundEvents()]).then(([a, e]) => {
      setAlerts(a);
      setEvents(e);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <NavBar />
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-64" />
          ))}
        </div>
      </div>
    );
  }

  const byHour = incidentsByHour(alerts);
  const trend = alertsTrend(alerts);
  const windows = topRiskyWindows(alerts);
  const leaders = hydrophoneLeaderboard(alerts, events);
  const fog = fogFrequency();
  const points = heatPoints(alerts);
  const peak = windows[0];

  return (
    <div className="min-h-screen">
      <NavBar />
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5">
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <TrendingUp className="h-6 w-6 text-teal" /> Аналитика и прогноз
          </h1>
          <p className="text-sm text-muted">
            Паттерны риска по данным {alerts.length} тревог и {events.length} акустических событий
          </p>
        </div>

        {/* highlight banner */}
        {peak && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm">
            <Flame className="h-5 w-5 text-red-400" />
            <span>
              Пик браконьерства: <b className="text-red-300">{peak.label}</b> · самая активная зона —{" "}
              <b className="text-red-300">{leaders[0]?.name}</b>. Модель прогнозирует горячие точки заранее.
            </span>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Heatmap */}
          <Card title="Тепловая карта зон риска" icon={<Flame className="h-4 w-4" />} className="lg:row-span-2">
            <div className="h-[340px] overflow-hidden rounded-lg border border-border">
              <HeatMap points={points} />
            </div>
          </Card>

          {/* Incidents by hour */}
          <Card title="Инциденты по часам суток" icon={<Clock className="h-4 w-4" />}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={byHour}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis dataKey="hour" tick={{ fill: "#94a3b8", fontSize: 10 }} interval={2} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} width={24} />
                <Tooltip contentStyle={{ background: "#0f1f38", border: "1px solid #1e3a5f", borderRadius: 8 }} />
                <Bar dataKey="count" fill="#2dd4bf" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Trend */}
          <Card title="Динамика тревог (30 дней)" icon={<TrendingUp className="h-4 w-4" />}>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 10 }} interval={5} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} width={24} />
                <Tooltip contentStyle={{ background: "#0f1f38", border: "1px solid #1e3a5f", borderRadius: 8 }} />
                <Line type="monotone" dataKey="count" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {/* Risky windows */}
          <Card title="Самые опасные интервалы" icon={<AlertTriangle className="h-4 w-4" />}>
            <ul className="space-y-2">
              {windows.map((w, i) => (
                <li key={w.label} className="flex items-center justify-between rounded-lg bg-panel2 px-3 py-2 text-sm">
                  <span className={i === 0 ? "font-semibold text-red-300" : ""}>{w.label}</span>
                  <span className="tabular-nums text-muted">{w.count} тревог</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Leaderboard */}
          <Card title="Рейтинг гидрофонов" icon={<Trophy className="h-4 w-4" />}>
            <ul className="space-y-1.5">
              {leaders.slice(0, 6).map((l, i) => (
                <li key={l.id} className="flex items-center gap-2 text-sm">
                  <span className="w-5 text-center text-muted">{i + 1}</span>
                  <span className="flex-1">{l.name}</span>
                  <span className="tabular-nums text-teal">{l.detections}</span>
                  <span className="w-12 text-right text-[10px] text-muted">{l.uptime}%</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Fog frequency */}
          <Card title="Частота туманов по зонам" icon={<CloudFog className="h-4 w-4" />}>
            <ul className="space-y-1.5">
              {fog.slice(0, 6).map((f) => (
                <li key={f.id} className="flex items-center gap-2 text-sm">
                  <span className="w-16">{f.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel2">
                    <div className="h-full rounded-full bg-slate-400" style={{ width: `${f.pct}%` }} />
                  </div>
                  <span className="w-9 text-right tabular-nums text-muted">{f.pct}%</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
