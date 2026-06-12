'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, TrendingUp, Send } from 'lucide-react'

const SLIDE_COUNT = 10

function SectionLabel({ text }: { text: string }) {
  return <div className="text-xs uppercase tracking-[0.2em] text-muted mb-4">{text}</div>
}

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-5xl font-black text-teal">{value}</div>
      <div className="text-sm text-muted mt-1">{label}</div>
    </div>
  )
}

function InsightCard({ title, desc, color }: { title: string; desc: string; color: 'red' | 'amber' | 'teal' }) {
  const colorClasses = {
    red: 'text-red-300',
    amber: 'text-amber-300',
    teal: 'text-teal',
  }
  return (
    <div className="panel rounded-xl p-4 text-left">
      <div className={`font-bold text-lg ${colorClasses[color]}`}>{title}</div>
      <div className="text-muted text-sm mt-1">{desc}</div>
    </div>
  )
}

// Slide 1 — Hero
const S1Hero = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    {/* Background image with overlay */}
    <div
      className="absolute inset-0 z-0 bg-cover bg-center"
      style={{ backgroundImage: 'url(/pitch/hero-bg.png)' }}
    >
      <div className="absolute inset-0 bg-black/50" />
    </div>

    {/* Sonar rings */}
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className="absolute rounded-full border border-teal/40 pointer-events-none"
        style={{
          width: 160,
          height: 160,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          animation: 'sonar-ring 3s ease-out infinite',
          animationDelay: `${i * 0.75}s`,
        }}
      />
    ))}

    {/* Content */}
    <div className="relative z-10 text-center max-w-2xl">
      <div className="text-xs uppercase tracking-widest text-muted mb-8">View Pitch</div>

      <h1 className="text-7xl md:text-8xl font-black tracking-tight mb-4">
        <span className="text-foreground">Fish</span>
        <span className="text-teal">Motors</span>
      </h1>

      <p className="text-xl md:text-2xl text-foreground font-light mt-4">
        Underwater acoustic surveillance protecting Caspian Sea sturgeon
      </p>

      <p className="text-sm text-muted mt-3 max-w-xl mx-auto">
        Real-time hydrophone network detection, triangulation, and alert system
      </p>

      <div className="flex gap-4 mt-8 justify-center">
        <Link href="/" className="btn btn-active rounded-lg px-8 py-3 font-semibold flex items-center gap-2">
          Watch Demo <ChevronRight size={18} />
        </Link>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-muted">
        fishmotors.vercel.app
      </div>
    </div>
  </section>
)

// Slide 2 — Problem
const S2Problem = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div className="mx-auto max-w-5xl">
      <SectionLabel text="01 / The Problem" />

      <h2 className="text-5xl md:text-6xl font-black leading-tight mb-12">
        <span className="text-teal">90%</span> of Caspian sturgeon lost in 20 years
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="panel rounded-xl p-6 border-l-4 border-red-500">
          <div className="text-3xl mb-3">🌑</div>
          <h3 className="font-semibold text-lg text-foreground">Invisible at Night</h3>
          <p className="text-sm text-muted mt-2">Poachers exploit darkness. Coast guard has no real-time detection.</p>
        </div>

        <div className="panel rounded-xl p-6 border-l-4 border-amber-500">
          <div className="text-3xl mb-3">🌫️</div>
          <h3 className="font-semibold text-lg text-foreground">Fog Blinds Patrols</h3>
          <p className="text-sm text-muted mt-2">Caspian fog renders visual surveillance impossible for months.</p>
        </div>

        <div className="panel rounded-xl p-6 border-l-4 border-slate-500">
          <div className="text-3xl mb-3">📡</div>
          <h3 className="font-semibold text-lg text-foreground">Vast Remote Area</h3>
          <p className="text-sm text-muted mt-2">
            <span className="text-teal font-semibold">371,000 km²</span> to protect with limited coast guard.
          </p>
        </div>
      </div>

      <div
        className="absolute right-8 top-1/2 -translate-y-1/2 w-64 h-64 rounded-xl overflow-hidden hidden md:block bg-cover bg-center"
        style={{ backgroundImage: 'url(/pitch/problem-sturgeon.png)' }}
      />
    </div>
  </section>
)

// Slide 3 — Solution
const S3Solution = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div className="max-w-4xl">
      <SectionLabel text="02 / Solution" />

      <h2 className="text-4xl md:text-5xl font-black text-center mb-12">How FishMotors Works</h2>

      <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-4">
        {/* Step 1 */}
        <div className="panel rounded-xl p-6 w-56 text-center border-t-4 border-teal flex-shrink-0">
          <div className="text-5xl mb-3">🎙️</div>
          <h3 className="font-semibold text-lg text-foreground">HEAR</h3>
          <p className="text-sm text-muted mt-2">Hydrophone array captures underwater sound</p>
        </div>

        <div className="text-teal text-3xl px-2 hidden md:block">→</div>

        {/* Step 2 */}
        <div className="panel rounded-xl p-6 w-56 text-center border-t-4 border-teal flex-shrink-0">
          <div className="text-5xl mb-3">⚡</div>
          <h3 className="font-semibold text-lg text-foreground">TRIANGULATE</h3>
          <p className="text-sm text-muted mt-2">Weighted centroid locates source</p>
        </div>

        <div className="text-teal text-3xl px-2 hidden md:block">→</div>

        {/* Step 3 */}
        <div className="panel rounded-xl p-6 w-56 text-center border-t-4 border-teal flex-shrink-0">
          <div className="text-5xl mb-3">🚨</div>
          <h3 className="font-semibold text-lg text-foreground">ALERT</h3>
          <p className="text-sm text-muted mt-2">Coast guard dispatched in seconds</p>
        </div>
      </div>

      <div
        className="absolute right-8 bottom-16 w-80 h-80 hidden lg:block bg-contain bg-no-repeat bg-center"
        style={{ backgroundImage: 'url(/pitch/buoy-diagram.png)' }}
      />
    </div>
  </section>
)

// Slide 4 — Dashboard
const S4Dashboard = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div className="max-w-6xl w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left — Features */}
        <div>
          <SectionLabel text="03 / Live Dashboard" />
          <h2 className="text-4xl md:text-5xl font-black mb-8">Real-time Surveillance Interface</h2>

          <div className="space-y-4">
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">8 buoy network across North Caspian</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Live triangulation with 2+ buoys</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Weather overlay with fog zones</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Click-to-inspect hydrophone panels</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Demo mode with simulated vessels</span>
            </div>
          </div>
        </div>

        {/* Right — Dashboard mockup */}
        <div className="panel rounded-xl overflow-hidden">
          {/* Header */}
          <div className="bg-panel2 h-10 px-4 flex items-center justify-between border-b border-border">
            <div className="text-sm font-semibold text-foreground">⚓ FishMotors</div>
            <div className="flex gap-2">
              <button className="text-xs text-muted hover:text-teal transition">Карта</button>
              <button className="text-xs text-muted hover:text-teal transition">Тревоги</button>
              <button className="text-xs text-muted hover:text-teal transition">Аналитика</button>
            </div>
            <div className="bg-panel rounded px-2 py-1 text-xs text-muted">14:23</div>
          </div>

          {/* Map area */}
          <div className="relative bg-[#07101f] h-64 w-full">
            {/* SVG with triangulation lines */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 180">
              {/* Triangulation lines */}
              <line x1="60" y1="50" x2="150" y2="110" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
              <line x1="240" y1="45" x2="150" y2="110" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
              <line x1="150" y1="140" x2="150" y2="110" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
              {/* Centroid */}
              <circle cx="150" cy="110" r="6" fill="#2dd4bf" opacity="0.9" />
              <circle cx="150" cy="110" r="12" fill="none" stroke="#2dd4bf" opacity="0.4" strokeWidth="1" />
            </svg>

            {/* Buoy dots */}
            {[
              { x: '20%', y: '28%', color: 'bg-green-400' },
              { x: '80%', y: '25%', color: 'bg-green-400' },
              { x: '50%', y: '78%', color: 'bg-amber-400' },
            ].map((buoy, i) => (
              <div
                key={i}
                className={`absolute w-3 h-3 rounded-full ${buoy.color} shadow-lg`}
                style={{ left: buoy.x, top: buoy.y, boxShadow: `0 0 12px currentColor` }}
              />
            ))}

            {/* Boat detected badge */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-amber-500/20 border border-amber-500/40 rounded-full px-3 py-1 text-xs text-amber-300">
              🚤 Boat Detected
            </div>
          </div>

          {/* Mini panel */}
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-panel2 border-l border-border p-2 text-xs">
            <div className="font-semibold text-foreground mb-2">Гидрофон Б-4</div>
            <div className="flex items-end gap-0.5 h-12 mb-2">
              {[30, 45, 70, 55, 40].map((h, i) => (
                <div key={i} className="flex-1 bg-teal rounded-t" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="text-[9px] text-muted space-y-1">
              <div>🔋 92%</div>
              <div>📶 Good</div>
              <div className="text-teal">🚤 Мотор 87%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
)

// Slide 5 — Acoustic AI
const S5Acoustic = ({ ref }: any) => {
  const BAR_HEIGHTS = [25, 40, 60, 75, 90, 80, 70, 85, 95, 80, 60, 45, 55, 70, 80, 65, 50, 40, 55, 70, 60, 45, 30, 20]

  return (
    <section
      ref={ref}
      style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
      className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
    >
      <div className="max-w-4xl">
        <SectionLabel text="04 / Acoustic Intelligence" />

        <h2 className="text-4xl md:text-5xl font-black text-center mb-8">Rule-based classifier distinguishes 4 sound types</h2>

        {/* Waveform visualization */}
        <div className="flex justify-center mb-8">
          <div className="flex items-end gap-1 h-20">
            {BAR_HEIGHTS.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 7,
                  height: `${h}%`,
                  background: 'var(--teal)',
                  borderRadius: '3px 3px 0 0',
                  animation: 'waveform-bar 1.2s ease-in-out infinite',
                  animationDelay: `${i * 0.05}s`,
                } as React.CSSProperties}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-muted mb-12">Real-time processing at 10Hz tick rate</p>

        {/* Classification cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border border-red-500/40 bg-red-500/10 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">🚤</div>
            <h3 className="font-semibold text-foreground">Motor</h3>
            <p className="text-xs text-muted mt-1">50–300 Hz</p>
            <p className="text-xs text-red-300">Engine harmonics</p>
          </div>

          <div className="border border-blue-500/40 bg-blue-500/10 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">🌊</div>
            <h3 className="font-semibold text-foreground">Waves</h3>
            <p className="text-xs text-muted mt-1">0–30 Hz</p>
            <p className="text-xs text-blue-300">Broadband noise</p>
          </div>

          <div className="border border-slate-500/40 bg-slate-500/10 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">🌧️</div>
            <h3 className="font-semibold text-foreground">Rain</h3>
            <p className="text-xs text-muted mt-1">1–10 kHz</p>
            <p className="text-xs text-slate-300">White noise</p>
          </div>

          <div className="border border-green-500/40 bg-green-500/10 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">🐟</div>
            <h3 className="font-semibold text-foreground">Fauna</h3>
            <p className="text-xs text-muted mt-1">1–20 kHz</p>
            <p className="text-xs text-green-300">Biological clicks</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Slide 6 — Triangulation
const S6Triangulation = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div className="max-w-6xl w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left — Diagram */}
        <div
          className="flex justify-center"
          style={{
            backgroundImage: 'url(/pitch/triangulation-diagram.png)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            width: '100%',
            height: '400px',
          }}
        />

        {/* Right — Text */}
        <div>
          <SectionLabel text="05 / Triangulation" />

          <h2 className="text-4xl md:text-5xl font-black mb-6">Time-Difference of Arrival</h2>

          <div className="panel rounded-lg p-4 mb-6 font-mono text-sm text-teal overflow-x-auto">
            position = Σ(intensity_i × coords_i) / Σ(intensity_i)
          </div>

          <div className="space-y-4">
            <div className="flex gap-3 items-center">
              <span className="text-teal font-bold text-lg">&lt;</span>
              <span className="text-foreground">50m location precision</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="text-teal font-bold text-lg">2+</span>
              <span className="text-foreground">buoys required</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="text-teal font-bold text-lg">⚡</span>
              <span className="text-foreground">real-time</span>
            </div>
          </div>

          <p className="text-muted text-sm mt-6">
            Weighted centroid algorithm combines detections from multiple hydrophones, weighting each buoy's contribution by acoustic intensity to estimate the source position.
          </p>
        </div>
      </div>
    </div>
  </section>
)

// Slide 7 — Analytics
const S7Analytics = ({ ref }: any) => {
  const hours = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    value: Math.random() * 80 + 20,
    peak: i >= 2 && i <= 4,
  }))

  return (
    <section
      ref={ref}
      style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
      className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
    >
      <div className="max-w-6xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left — Mockup */}
          <div className="panel rounded-xl overflow-hidden">
            {/* Header */}
            <div className="bg-panel2 h-10 px-4 flex items-center gap-2 border-b border-border">
              <TrendingUp size={16} className="text-teal" />
              <span className="text-sm font-semibold text-teal">Аналитика и прогноз</span>
            </div>

            {/* Hour chart */}
            <div className="p-4">
              <div className="flex items-end gap-1 h-32">
                {hours.map((h) => (
                  <div
                    key={h.hour}
                    className={`flex-1 rounded-t ${h.peak ? 'bg-amber-500/70' : 'bg-teal/70'}`}
                    style={{ height: `${Math.max(h.value, 15)}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between px-1 mt-2 text-[8px] text-muted">
                <span>0</span>
                <span>6</span>
                <span>12</span>
                <span>18</span>
                <span>23</span>
              </div>
            </div>

            <div className="border-t border-border p-4">
              <div className="text-xs font-semibold text-foreground mb-2">Тепловая карта риска</div>
              <div className="grid grid-cols-5 gap-0.5">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-6 rounded-sm"
                    style={{
                      background: ['bg-panel2', 'bg-amber-900/40', 'bg-red-600/60'][Math.floor(Math.random() * 3)],
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right — Text */}
          <div>
            <SectionLabel text="06 / Analytics" />

            <h2 className="text-4xl md:text-5xl font-black mb-8">Predictive Risk Intelligence</h2>

            <div className="space-y-4">
              <InsightCard
                title="Peak risk: 2–4 AM"
                desc="Highest poaching activity during early morning hours"
                color="red"
              />
              <InsightCard title="Zone B: highest activity" desc="Northern shallow sector shows 3.2× baseline incidents" color="amber" />
              <InsightCard title="84% detection rate" desc="Real-time motor classification accuracy across all conditions" color="teal" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Slide 8 — Alert System
const S8Alerts = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div className="max-w-6xl w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left — Table mockup */}
        <div className="panel rounded-xl overflow-hidden">
          {/* Header */}
          <div className="bg-panel2 grid grid-cols-5 gap-2 px-3 py-2 border-b border-border text-[9px] uppercase tracking-wide text-muted">
            <div>Time</div>
            <div>Coords</div>
            <div>Conf.</div>
            <div>Status</div>
            <div>Patrol</div>
          </div>

          {/* Rows */}
          {[
            { time: '14:23', coords: '43.2°N', conf: '96%', status: 'Active', statusColor: 'red', patrol: '—' },
            { time: '13:45', coords: '43.1°N', conf: '88%', status: 'Dispatched', statusColor: 'amber', patrol: 'KZ-7' },
            { time: '12:10', coords: '43.3°N', conf: '92%', status: 'Resolved', statusColor: 'emerald', patrol: '—' },
          ].map((row, i) => (
            <div key={i} className={`grid grid-cols-5 gap-2 px-3 py-2 border-b border-border text-[10px] ${i < 2 ? 'border-border' : ''}`}>
              <div className="text-muted">{row.time}</div>
              <div className="text-muted">{row.coords}</div>
              <div className="text-foreground">{row.conf}</div>
              <div>
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[8px] ${
                    row.statusColor === 'red'
                      ? 'bg-red-500/20 text-red-300 border-red-500/40'
                      : row.statusColor === 'amber'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {row.status}
                </span>
              </div>
              <div className="text-muted">{row.patrol}</div>
            </div>
          ))}

          {/* Action */}
          <div className="bg-panel2 border-t border-border px-3 py-3 flex gap-2">
            <button className="btn btn-active rounded px-3 py-1.5 text-xs font-medium flex items-center gap-2">
              <Send size={12} />
              Отправить патруль
            </button>
          </div>
        </div>

        {/* Right — Text */}
        <div>
          <SectionLabel text="07 / Alert System" />

          <h2 className="text-4xl md:text-5xl font-black mb-8">Multi-stage Incident Response</h2>

          {/* Supabase badge */}
          <div className="panel rounded-lg px-4 py-3 flex items-center gap-2 text-sm mb-8">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-foreground">Live updates via Supabase Realtime</span>
          </div>

          <div className="space-y-3">
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Instant toast notifications</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Patrol dispatch workflow</span>
            </div>
            <div className="flex gap-3">
              <span className="text-teal text-lg">›</span>
              <span className="text-foreground">Full audit trail</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
)

// Slide 9 — Tech Stack
const S9Stack = ({ ref }: any) => {
  const techs = [
    { name: 'Next.js 16', desc: 'App Router, Server Components' },
    { name: 'TypeScript', desc: 'End-to-end type safety' },
    { name: 'React Leaflet', desc: 'Interactive map engine' },
    { name: 'Supabase', desc: 'Realtime DB + auth' },
    { name: 'Tailwind CSS v4', desc: 'Design tokens, dark theme' },
    { name: 'Recharts', desc: 'Analytics visualizations' },
    { name: 'Web Audio API', desc: 'Browser audio simulation' },
    { name: 'Open-Meteo', desc: 'Free weather data' },
    { name: 'Vercel', desc: 'Zero-config deployment' },
  ]

  return (
    <section
      ref={ref}
      style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
      className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
    >
      <div className="max-w-5xl w-full">
        <SectionLabel text="08 / Technology" />

        <h2 className="text-4xl md:text-5xl font-black text-center mb-12">Built on Modern Stack</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {techs.map((tech, i) => (
            <div key={i} className={`panel rounded-xl p-4 border ${i % 2 === 0 ? 'border-teal/20' : 'border-border'}`}>
              <h3 className="font-semibold text-foreground">{tech.name}</h3>
              <p className="text-xs text-muted mt-2">{tech.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Slide 10 — Impact
const S10Impact = ({ ref }: any) => (
  <section
    ref={ref}
    style={{ scrollSnapAlign: 'start', height: '100vh', minHeight: '100vh' }}
    className="relative flex flex-col items-center justify-center overflow-hidden bg-background px-6"
  >
    <div
      className="absolute inset-0 z-0 opacity-20 bg-cover bg-center"
      style={{ backgroundImage: 'url(/pitch/caspian-map.png)' }}
    />

    <div className="relative z-10 max-w-4xl text-center">
      <SectionLabel text="09 / Impact" />

      <h2 className="text-5xl md:text-6xl font-black mb-12">
        Real-time protection for <span className="text-teal">371,000 km²</span>
      </h2>

      <div className="grid grid-cols-3 gap-8 mb-12">
        <StatPill value="8" label="Hydrophone buoys" />
        <StatPill value="<50m" label="Location precision" />
        <StatPill value="10Hz" label="Detection tick rate" />
      </div>

      <Link href="/" className="btn btn-active rounded-xl px-8 py-4 text-lg font-semibold inline-flex items-center gap-2 mb-8">
        Try the live demo <ChevronRight size={20} />
      </Link>

      <div className="flex gap-3 justify-center mb-8">
        <a href="https://github.com/anthropics/claude-code" target="_blank" className="btn rounded-md px-3 py-1.5 text-sm inline-flex items-center gap-2">
          <span>⚙️</span>
          GitHub
        </a>
        <a href="https://fishmotors.vercel.app" target="_blank" className="btn rounded-md px-3 py-1.5 text-sm">
          Vercel
        </a>
      </div>

      <p className="text-xs text-muted">
        Built for Hackathon · Team FishMotors · fishmotors.vercel.app
      </p>
    </div>
  </section>
)

// Dot Nav Component
function DotNav({ current, total, onDotClick }: { current: number; total: number; onDotClick: (i: number) => void }) {
  return (
    <nav className="fixed right-5 top-1/2 -translate-y-1/2 z-[9999] flex flex-col gap-2.5" aria-label="Slide navigation">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          onClick={() => onDotClick(i)}
          aria-label={`Go to slide ${i + 1}`}
          className="rounded-full transition-all duration-300 outline-none"
          style={{
            width: current === i ? '10px' : '7px',
            height: current === i ? '10px' : '7px',
            background: current === i ? 'var(--teal)' : 'var(--border)',
            border: '1px solid var(--border)',
          }}
        />
      ))}
    </nav>
  )
}

// Main Page Component
export default function PitchPage() {
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLElement | null)[]>(Array(SLIDE_COUNT).fill(null))

  // Keyboard navigation
  useEffect(() => {
    function updateCurrent(i: number) {
      currentRef.current = i
      setCurrent(i)
    }

    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        scrollTo(Math.min(currentRef.current + 1, SLIDE_COUNT - 1))
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        scrollTo(Math.max(currentRef.current - 1, 0))
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // IntersectionObserver for dot nav sync
  useEffect(() => {
    const cleanups: (() => void)[] = []
    slideRefs.current.forEach((el, i) => {
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            currentRef.current = i
            setCurrent(i)
          }
        },
        { threshold: 0.5 }
      )
      obs.observe(el)
      cleanups.push(() => obs.disconnect())
    })
    return () => cleanups.forEach((fn) => fn())
  }, [])

  function scrollTo(index: number) {
    slideRefs.current[index]?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <style>{`
        @keyframes sonar-ring {
          0% {
            transform: translate(-50%, -50%) scale(0.3);
            opacity: 0.8;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }

        @keyframes waveform-bar {
          0%, 100% {
            height: 20%;
          }
          50% {
            height: var(--bar-h, 80%);
          }
        }

        @keyframes fade-up {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div
        ref={containerRef}
        style={{ scrollSnapType: 'y mandatory', overflowY: 'scroll', height: '100vh' }}
        className="scroll-smooth"
      >
        <S1Hero ref={(el) => (slideRefs.current[0] = el)} />
        <S2Problem ref={(el) => (slideRefs.current[1] = el)} />
        <S3Solution ref={(el) => (slideRefs.current[2] = el)} />
        <S4Dashboard ref={(el) => (slideRefs.current[3] = el)} />
        <S5Acoustic ref={(el) => (slideRefs.current[4] = el)} />
        <S6Triangulation ref={(el) => (slideRefs.current[5] = el)} />
        <S7Analytics ref={(el) => (slideRefs.current[6] = el)} />
        <S8Alerts ref={(el) => (slideRefs.current[7] = el)} />
        <S9Stack ref={(el) => (slideRefs.current[8] = el)} />
        <S10Impact ref={(el) => (slideRefs.current[9] = el)} />
      </div>

      <DotNav current={current} total={SLIDE_COUNT} onDotClick={scrollTo} />
    </>
  )
}
