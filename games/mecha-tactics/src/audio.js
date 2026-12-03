'use strict';
/* ============================================================
   audio.js — 効果音（WebAudioでその場で作る。音声ファイルは使わない）
   ============================================================ */
const Snd = {
  ac: null, on: true,
  ensure() {
    if (!this.ac) {
      try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; }
    }
    if (this.ac && this.ac.state === 'suspended') this.ac.resume().catch(() => {});
    return this.ac;
  },
  tone(f0, f1, dur, type, vol, delay) {
    const ac = this.ac, t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, delay, cutoff) {
    const ac = this.ac, t = ac.currentTime + (delay || 0);
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = cutoff || 1800;
    g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start(t);
  },
  play(name) {
    if (!this.on) return;
    try {
      if (!this.ensure()) return;
      const f = SOUNDS[name];
      if (f) f(this);
    } catch (e) { /* 音が出せなくてもゲームは続ける */ }
  },
};
const SOUNDS = {
  tap: (s) => s.tone(700, 700, 0.04, 'square', 0.04),
  tick: (s) => s.tone(1100, 1100, 0.05, 'square', 0.06),
  select: (s) => s.tone(520, 800, 0.09, 'triangle', 0.09),
  move: (s) => s.tone(200, 340, 0.16, 'sawtooth', 0.04),
  deny: (s) => s.tone(190, 130, 0.14, 'square', 0.06),
  lock: (s) => s.tone(980, 980, 0.05, 'square', 0.07),
  shot: (s) => s.tone(1300, 280, 0.2, 'sawtooth', 0.07),
  slash: (s) => { s.noise(0.12, 0.2, 0, 4000); s.tone(760, 180, 0.12, 'triangle', 0.08); },
  missile: (s) => s.tone(260, 760, 0.45, 'triangle', 0.06),
  hit: (s) => { s.noise(0.16, 0.3, 0, 1400); s.tone(170, 60, 0.2, 'square', 0.1); },
  crit: (s) => { s.noise(0.25, 0.4, 0, 2200); s.tone(170, 50, 0.3, 'square', 0.12); s.tone(880, 1500, 0.28, 'square', 0.07, 0.06); },
  miss: (s) => s.tone(520, 240, 0.26, 'sine', 0.08),
  guard: (s) => s.tone(300, 260, 0.12, 'square', 0.08),
  boom: (s) => { s.noise(0.6, 0.5, 0, 900); s.tone(130, 28, 0.6, 'sawtooth', 0.16); },
  heal: (s) => s.tone(620, 980, 0.22, 'sine', 0.06),
  pull: (s) => { for (let i = 0; i < 6; i++) s.tone(300 + i * 90, 300 + i * 90, 0.07, 'square', 0.05, i * 0.07); },
  rare: (s) => { [659, 880, 1175].forEach((f, i) => s.tone(f, f, 0.2, 'triangle', 0.1, i * 0.1)); },
  ultra: (s) => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => s.tone(f, f, 0.26, 'triangle', 0.11, i * 0.09)); s.noise(0.5, 0.12, 0.5, 6000); },
  phase: (s) => { s.tone(440, 440, 0.1, 'triangle', 0.08); s.tone(660, 660, 0.18, 'triangle', 0.08, 0.1); },
  alert: (s) => { s.tone(880, 880, 0.08, 'square', 0.07); s.tone(880, 880, 0.08, 'square', 0.07, 0.13); },
  win: (s) => { [523, 659, 784, 1047].forEach((f, i) => s.tone(f, f, 0.22, 'triangle', 0.1, i * 0.13)); },
  lose: (s) => { [440, 370, 311, 220].forEach((f, i) => s.tone(f, f, 0.28, 'triangle', 0.09, i * 0.17)); },
};
