// audio.js — every sound in Sunnypatch Garden, synthesized live with the
// WebAudio API. One job: sounds. No audio files, no network, nothing to load.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export function playPlant() { tone(420, 0.12, 'sine', 0.12, 0, 640); }
export function playWater() { noise(0.35, 0.16, 1400); tone(300, 0.2, 'sine', 0.05, 0, 180); }
export function playHarvest() { tone(660, 0.1, 'triangle', 0.14); tone(880, 0.16, 'triangle', 0.14, 0.09); }
export function playCoin() { tone(1180, 0.09, 'square', 0.06); tone(1560, 0.14, 'square', 0.06, 0.08); }
export function playBuy() { tone(520, 0.08, 'sine', 0.1); tone(700, 0.1, 'sine', 0.1, 0.07); }
export function playError() { tone(180, 0.16, 'sawtooth', 0.07, 0, 140); }
export function playDay() {
  tone(523, 0.12, 'triangle', 0.1);
  tone(659, 0.12, 'triangle', 0.1, 0.11);
  tone(784, 0.2, 'triangle', 0.12, 0.22);
}
export function playWither() { tone(320, 0.3, 'sawtooth', 0.06, 0, 160); }
