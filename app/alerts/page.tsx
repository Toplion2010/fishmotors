"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Bell, MapPin, Send, ShieldCheck, X } from "lucide-react";
import NavBar from "../NavBar";
import { fetchAlerts, subscribeAlerts } from "@/lib/supabase";
import { HYDROPHONES, PATROLS } from "@/lib/mock-data";
import type { Alert, AlertStatus } from "@/lib/types";

const Map = dynamic(() => import("../Map"), { ssr: false });

const STATUS_META: Record<AlertStatus, { label: string; cls: string }> = {
  active: { label: "Активна", cls: "bg-red-500/20 text-red-300 border-red-500/40" },
  dispatched: { label: "Патруль выслан", cls: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  resolved: { label: "Разрешена", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
};

function StatusBadge({ status }: { status: AlertStatus }) {
  const m = STATUS_META[status];
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${m.cls}`}>{m.label}</span>;
}

interface Toast {
  id: number;
  msg: string;
}

function makeSyntheticAlert(): Alert {
  const pool = HYDROPHONES.slice(4); // Kigach cluster
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 2);
  const lat = picked.reduce((s, h) => s + h.lat, 0) / picked.length + (Math.random() - 0.5) * 0.05;
  const lng = picked.reduce((s, h) => s + h.lng, 0) / picked.length + (Math.random() - 0.5) * 0.05;
  return {
    id: `alert_live_${Date.now()}`,
    timestamp: new Date().toISOString(),
    lat,
    lng,
    confidence: 0.7 + Math.random() * 0.29,
    hydrophoneIds: picked.map((h) => h.id),
    status: "active",
    patrol: null,
  };
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | AlertStatus>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selected, setSelected] = useState<Alert | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // initial load + realtime subscription (falls back to mock when Supabase is off)
  useEffect(() => {
    fetchAlerts().then((a) => {
      setAlerts(a);
      setLoading(false);
    });
    const unsub = subscribeAlerts(() => fetchAlerts().then(setAlerts));
    return unsub;
  }, []);

  // simulate incoming live alerts (demonstrates toasts + live table updates)
  useEffect(() => {
    const t = setInterval(() => {
      const a = makeSyntheticAlert();
      setAlerts((prev) => [a, ...prev]);
      const toast = { id: Date.now(), msg: `Новая тревога · ${a.lat.toFixed(3)}, ${a.lng.toFixed(3)}` };
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== toast.id)), 5000);
    }, 18000);
    return () => clearInterval(t);
  }, []);

  function dispatch(alert: Alert) {
    const patrol = PATROLS[Math.floor(Math.random() * PATROLS.length)];
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, status: "dispatched", patrol } : a))
    );
    setSelected((s) => (s && s.id === alert.id ? { ...s, status: "dispatched", patrol } : s));
    const toast = { id: Date.now(), msg: `${patrol} выслан на тревогу` };
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== toast.id)), 5000);
  }

  function resolve(alert: Alert) {
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, status: "resolved" } : a)));
    setSelected((s) => (s && s.id === alert.id ? { ...s, status: "resolved" } : s));
  }

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      const t = +new Date(a.timestamp);
      if (fromDate && t < +new Date(fromDate)) return false;
      if (toDate && t > +new Date(toDate) + 86400000) return false;
      return true;
    });
  }, [alerts, statusFilter, fromDate, toDate]);

  const counts = useMemo(
    () => ({
      active: alerts.filter((a) => a.status === "active").length,
      dispatched: alerts.filter((a) => a.status === "dispatched").length,
      resolved: alerts.filter((a) => a.status === "resolved").length,
    }),
    [alerts]
  );

  return (
    <div className="min-h-screen">
      <NavBar />
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Bell className="h-6 w-6 text-teal" /> Журнал тревог
            </h1>
            <p className="text-sm text-muted">История обнаружений и работа инспекторов</p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-red-300">
              Активные: <b>{counts.active}</b>
            </span>
            <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-amber-300">
              В работе: <b>{counts.dispatched}</b>
            </span>
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
              Разрешено: <b>{counts.resolved}</b>
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="text-xs text-muted">
            Статус
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="mt-1 block rounded-md border border-border bg-panel2 px-3 py-1.5 text-sm text-foreground"
            >
              <option value="all">Все</option>
              <option value="active">Активные</option>
              <option value="dispatched">Патруль выслан</option>
              <option value="resolved">Разрешённые</option>
            </select>
          </label>
          <label className="text-xs text-muted">
            С даты
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="mt-1 block rounded-md border border-border bg-panel2 px-3 py-1.5 text-sm text-foreground"
            />
          </label>
          <label className="text-xs text-muted">
            По дату
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="mt-1 block rounded-md border border-border bg-panel2 px-3 py-1.5 text-sm text-foreground"
            />
          </label>
          {(statusFilter !== "all" || fromDate || toDate) && (
            <button
              onClick={() => {
                setStatusFilter("all");
                setFromDate("");
                setToDate("");
              }}
              className="btn rounded-md px-3 py-1.5 text-sm"
            >
              Сбросить
            </button>
          )}
        </div>

        {/* Table */}
        <div className="panel overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-panel2 text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Время</th>
                  <th className="px-4 py-3">Координаты</th>
                  <th className="px-4 py-3">Уверенность</th>
                  <th className="px-4 py-3">Гидрофоны</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">Патруль</th>
                </tr>
              </thead>
              <tbody>
                {loading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="skeleton h-5 w-full" />
                      </td>
                    </tr>
                  ))}
                {!loading &&
                  filtered.map((a) => (
                    <tr
                      key={a.id}
                      onClick={() => setSelected(a)}
                      className="cursor-pointer border-b border-border transition hover:bg-panel2"
                    >
                      <td className="px-4 py-3 tabular-nums">
                        {format(new Date(a.timestamp), "dd MMM, HH:mm", { locale: ru })}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-muted">
                        {a.lat.toFixed(4)}, {a.lng.toFixed(4)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={a.confidence >= 0.8 ? "text-red-300" : "text-amber-300"}>
                          {(a.confidence * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{a.hydrophoneIds.join(", ")}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-4 py-3 text-muted">{a.patrol ?? "—"}</td>
                    </tr>
                  ))}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted">
                      Нет тревог по выбранным фильтрам
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div className="panel w-full max-w-2xl rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <MapPin className="h-5 w-5 text-teal" /> Тревога
              </h2>
              <button onClick={() => setSelected(null)} className="btn rounded-md p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="h-56 overflow-hidden rounded-xl border border-border">
              <Map
                hydrophones={HYDROPHONES.filter((h) => selected.hydrophoneIds.includes(h.id)).map((h) => ({
                  ...h,
                  noiseLevel: 0.8,
                  detectingMotor: true,
                }))}
                boats={[
                  {
                    id: selected.id,
                    lat: selected.lat,
                    lng: selected.lng,
                    confidence: selected.confidence,
                    detectedBy: selected.hydrophoneIds,
                    speedKn: 0,
                    headingDeg: 0,
                  },
                ]}
                showBoats
                center={[selected.lat, selected.lng]}
                zoom={11}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <div className="text-xs text-muted">Время</div>
                <div>{format(new Date(selected.timestamp), "dd.MM.yyyy HH:mm", { locale: ru })}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Координаты</div>
                <div className="tabular-nums">{selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Уверенность</div>
                <div>{(selected.confidence * 100).toFixed(0)}%</div>
              </div>
              <div>
                <div className="text-xs text-muted">Статус</div>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div className="mt-2 text-sm">
              <span className="text-xs text-muted">Гидрофоны: </span>
              {selected.hydrophoneIds.join(", ")}
              {selected.patrol && (
                <>
                  <span className="ml-3 text-xs text-muted">Патруль: </span>
                  {selected.patrol}
                </>
              )}
            </div>

            <div className="mt-5 flex gap-2">
              {selected.status === "active" && (
                <button
                  onClick={() => dispatch(selected)}
                  className="btn btn-active flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                >
                  <Send className="h-4 w-4" /> Отправить патруль
                </button>
              )}
              {selected.status === "dispatched" && (
                <button
                  onClick={() => resolve(selected)}
                  className="btn flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                >
                  <ShieldCheck className="h-4 w-4" /> Отметить разрешённой
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed right-4 top-20 z-[3000] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-enter panel flex items-center gap-2 rounded-lg border-l-4 border-l-teal px-4 py-3 text-sm shadow-lg"
          >
            <Bell className="h-4 w-4 text-teal" /> {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
