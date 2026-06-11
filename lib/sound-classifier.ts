// Rule-based underwater sound classifier.
// Analyses a (synthetic or live) frequency spectrum and distinguishes:
//   🚤 motor  — 50-300 Hz with harmonics
//   🌊 waves  — 0.1-10 Hz broadband (infrasound)
//   🌧️ rain   — 1-10 kHz broadband white noise
//   🐟 fauna  — 1-20 kHz tonal (narrow peaks)
import type { SoundClass } from "./types";

export const NBINS = 64;
export const MIN_HZ = 1;
export const MAX_HZ = 20000;

// Log-spaced bin centre frequencies (1 Hz … 20 kHz).
export function binFreq(i: number): number {
  return MIN_HZ * Math.pow(MAX_HZ / MIN_HZ, i / (NBINS - 1));
}

export interface ClassResult {
  soundClass: SoundClass;
  confidence: number; // 0-1
  scores: Record<SoundClass, number>;
  dominantHz: number;
}

export const PRESETS: { key: SoundClass; label: string; emoji: string }[] = [
  { key: "motor", label: "Мотор лодки", emoji: "🚤" },
  { key: "waves", label: "Волны", emoji: "🌊" },
  { key: "rain", label: "Дождь", emoji: "🌧️" },
  { key: "fauna", label: "Морская фауна", emoji: "🐟" },
];

function bandEnergy(spec: number[], f0: number, f1: number): number {
  let e = 0;
  for (let i = 0; i < spec.length; i++) {
    const f = binFreq(i);
    if (f >= f0 && f <= f1) e += spec[i];
  }
  return e;
}

// Spectral flatness (geometric/arithmetic mean) over a band: ~1 = white noise, ~0 = tonal.
function bandFlatness(spec: number[], f0: number, f1: number): number {
  let logSum = 0;
  let arith = 0;
  let n = 0;
  for (let i = 0; i < spec.length; i++) {
    const f = binFreq(i);
    if (f >= f0 && f <= f1) {
      const v = spec[i] + 1e-6;
      logSum += Math.log(v);
      arith += v;
      n++;
    }
  }
  if (n === 0 || arith === 0) return 0;
  const geo = Math.exp(logSum / n);
  return geo / (arith / n);
}

// Generate a characteristic synthetic spectrum for a preset (with a little noise).
export function generateSample(preset: SoundClass, seed = Math.random()): number[] {
  const rng = (() => {
    let s = Math.floor(seed * 1e9) || 1;
    return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  })();
  const spec = new Array(NBINS).fill(0).map(() => rng() * 0.05); // noise floor

  const addPeak = (centerHz: number, amp: number, widthBins = 2) => {
    // nearest-bin gaussian in log-frequency space
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < NBINS; i++) {
      const dd = Math.abs(Math.log(binFreq(i)) - Math.log(centerHz));
      if (dd < best) {
        best = dd;
        nearest = i;
      }
    }
    for (let i = 0; i < NBINS; i++) {
      spec[i] += amp * Math.exp(-(((i - nearest) / widthBins) ** 2));
    }
  };

  const addBand = (f0: number, f1: number, amp: number) => {
    for (let i = 0; i < NBINS; i++) {
      const f = binFreq(i);
      if (f >= f0 && f <= f1) spec[i] += amp * (0.6 + rng() * 0.8);
    }
  };

  switch (preset) {
    case "motor": {
      const fundamental = 90 + rng() * 80; // 90-170 Hz
      addPeak(fundamental, 1.0, 1.5);
      addPeak(fundamental * 2, 0.7, 1.5);
      addPeak(fundamental * 3, 0.45, 1.5);
      break;
    }
    case "waves":
      addBand(1, 10, 1.0);
      break;
    case "rain":
      addBand(1000, 10000, 0.7);
      break;
    case "fauna":
      addPeak(3000 + rng() * 5000, 1.0, 1); // tonal whistle
      addPeak(8000 + rng() * 6000, 0.6, 1);
      break;
  }
  return spec;
}

export function classifySpectrum(spec: number[]): ClassResult {
  const eLow = bandEnergy(spec, 1, 10);
  const eMotor = bandEnergy(spec, 50, 300);
  const eHigh = bandEnergy(spec, 1000, 20000);
  const flatHigh = bandFlatness(spec, 1000, 20000);

  // harmonic structure in the motor band → ratio of peak energy at 2x/3x fundamental
  let dominantBin = 0;
  let dominantVal = 0;
  spec.forEach((v, i) => {
    if (v > dominantVal) {
      dominantVal = v;
      dominantBin = i;
    }
  });
  const dominantHz = binFreq(dominantBin);
  const harmonic = dominantHz >= 50 && dominantHz <= 300 ? 1.6 : 1;

  const scores: Record<SoundClass, number> = {
    motor: eMotor * harmonic,
    waves: eLow,
    rain: eHigh * flatHigh, // broadband, flat
    fauna: eHigh * (1 - flatHigh), // tonal, peaky
  };

  const total = scores.motor + scores.waves + scores.rain + scores.fauna || 1;
  let best: SoundClass = "motor";
  for (const k of Object.keys(scores) as SoundClass[]) if (scores[k] > scores[best]) best = k;

  return {
    soundClass: best,
    confidence: Math.min(0.99, scores[best] / total),
    scores,
    dominantHz: Math.round(dominantHz),
  };
}

// Convenience: classify a named preset sample.
export function classifyPreset(preset: SoundClass): ClassResult {
  return classifySpectrum(generateSample(preset));
}
