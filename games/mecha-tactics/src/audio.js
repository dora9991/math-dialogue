'use strict';
/* ============================================================
   audio.js — 効果音（WebAudioでその場で作る。音声ファイルは使わない）と、BGM（bgm/ フォルダの曲を流す）
   ============================================================ */
const Snd = {
  ac: null, on: true,
  ensure() {
    if (!this.ac) {
      try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; }
    }
    // 画面がかくれている間（ほかのタブ・ほかのアプリ）は、音を止めたままにする
    if (this.ac && this.ac.state !== 'running' && !document.hidden) { try { this.ac.resume().catch(() => {}); } catch (e) { /* 鳴らせなくても続ける */ } }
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
  // 風切り・ため用：通す高さが f0→f1 と動く雑音（q を上げると「ヒュッ」と細くなる）
  sweep(dur, vol, f0, f1, delay, q) {
    const ac = this.ac, t = ac.currentTime + (delay || 0);
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    src.buffer = buf; f.type = 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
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

  /* ---- 戦闘シーン（battle.js）用：音を重ねて厚くしてある ---- */
  sc_cutin: (s) => { s.sweep(0.42, 0.26, 500, 5200, 0, 1.4); s.tone(140, 620, 0.3, 'sawtooth', 0.05); s.tone(70, 46, 0.34, 'sine', 0.2, 0.3); s.noise(0.1, 0.22, 0.3, 2600); },
  sc_cutin2: (s) => { s.sweep(0.26, 0.22, 800, 5600, 0, 1.4); s.tone(220, 760, 0.2, 'sawtooth', 0.05); s.tone(80, 50, 0.24, 'sine', 0.16, 0.18); },
  sc_dash: (s) => { s.sweep(0.28, 0.24, 700, 3600, 0, 1); s.tone(90, 240, 0.26, 'sawtooth', 0.06); },
  sc_charge: (s) => { s.tone(120, 780, 0.44, 'sawtooth', 0.045); s.tone(240, 1560, 0.44, 'triangle', 0.04); s.sweep(0.44, 0.1, 400, 3800, 0, 3); },
  sc_slash: (s) => { s.sweep(0.16, 0.42, 7000, 1200, 0, 1.2); s.tone(1500, 240, 0.12, 'sawtooth', 0.07); s.tone(2600, 2100, 0.2, 'triangle', 0.05, 0.02); s.tone(150, 55, 0.16, 'sine', 0.22); },
  sc_claw: (s) => { for (let i = 0; i < 3; i++) { s.sweep(0.09, 0.34, 6500, 1800, i * 0.055, 1.2); s.tone(1700 - i * 200, 400, 0.07, 'sawtooth', 0.05, i * 0.055); } s.tone(140, 55, 0.2, 'sine', 0.2, 0.1); },
  sc_punch: (s) => { s.tone(190, 42, 0.24, 'sine', 0.42); s.noise(0.12, 0.5, 0, 700); s.tone(95, 60, 0.12, 'square', 0.1); },
  sc_lance: (s) => { s.sweep(0.1, 0.36, 2500, 8000, 0, 1.5); s.tone(900, 2400, 0.08, 'sawtooth', 0.06); s.tone(170, 48, 0.22, 'sine', 0.34, 0.03); s.noise(0.1, 0.3, 0.03, 1500); },
  sc_hammer: (s) => { s.tone(120, 30, 0.5, 'sine', 0.5); s.noise(0.34, 0.55, 0, 480); s.tone(64, 38, 0.4, 'square', 0.1); s.tone(520, 180, 0.3, 'triangle', 0.05, 0.02); },
  sc_beam: (s) => { s.tone(1900, 320, 0.38, 'sawtooth', 0.07); s.tone(1907, 326, 0.38, 'sawtooth', 0.06); s.tone(950, 160, 0.38, 'square', 0.04); s.sweep(0.3, 0.16, 6000, 1400, 0, 1); },
  sc_bullet: (s) => { s.noise(0.05, 0.36, 0, 2600); s.tone(240, 90, 0.06, 'square', 0.12); s.tone(1500, 600, 0.03, 'square', 0.04); },
  sc_cannon: (s) => { s.tone(150, 26, 0.6, 'sine', 0.5); s.noise(0.3, 0.6, 0, 1100); s.noise(0.7, 0.22, 0.04, 320); s.tone(420, 70, 0.2, 'sawtooth', 0.08); },
  sc_rail: (s) => { s.tone(3200, 900, 0.1, 'sawtooth', 0.09); s.noise(0.06, 0.5, 0, 9000); s.tone(110, 34, 0.5, 'sine', 0.4, 0.01); s.sweep(0.5, 0.18, 5200, 500, 0.02, 2); s.tone(1760, 1740, 0.5, 'sine', 0.035, 0.03); },
  sc_missile: (s) => { s.noise(0.08, 0.4, 0, 1800); s.sweep(0.68, 0.24, 900, 3400, 0.03, 1); s.tone(170, 520, 0.68, 'sawtooth', 0.035, 0.03); },
  sc_wave: (s) => { for (let i = 0; i < 4; i++) { s.tone(300 + i * 80, 900 + i * 120, 0.16, 'sine', 0.08, i * 0.07); s.tone(306 + i * 80, 912 + i * 120, 0.16, 'triangle', 0.05, i * 0.07); } },
  sc_hit: (s) => { s.tone(160, 44, 0.24, 'sine', 0.42); s.noise(0.16, 0.5, 0, 1700); s.tone(880, 220, 0.09, 'square', 0.06); s.noise(0.3, 0.14, 0.05, 500); },
  sc_crit: (s) => { s.tone(130, 28, 0.55, 'sine', 0.5); s.noise(0.3, 0.6, 0, 2600); s.noise(0.6, 0.2, 0.06, 420); [1047, 1568, 2093].forEach((f, i) => { s.tone(f, f, 0.34, 'triangle', 0.07, 0.05 + i * 0.045); s.tone(f * 1.005, f * 1.005, 0.34, 'sine', 0.05, 0.05 + i * 0.045); }); },
  sc_guard: (s) => { [523, 1310, 2140, 3170].forEach((f, i) => s.tone(f, f * 0.985, 0.34 - i * 0.05, i ? 'sine' : 'triangle', 0.1 - i * 0.018)); s.noise(0.05, 0.4, 0, 7000); s.tone(150, 70, 0.14, 'sine', 0.24); },
  sc_miss: (s) => { s.sweep(0.26, 0.26, 4200, 700, 0, 1.2); s.tone(880, 330, 0.24, 'sine', 0.05); },
  sc_explode: (s) => { s.tone(110, 22, 0.8, 'sine', 0.5); s.noise(0.5, 0.6, 0, 900); s.noise(0.95, 0.3, 0.06, 260); s.tone(260, 40, 0.3, 'sawtooth', 0.07); },
  sc_ko: (s) => { for (let i = 0; i < 3; i++) { s.noise(0.3, 0.42, i * 0.12, 1200 - i * 250); s.tone(170 - i * 28, 30, 0.34, 'sine', 0.32, i * 0.12); } s.tone(84, 20, 1.0, 'sine', 0.5, 0.38); s.noise(1.1, 0.42, 0.38, 380); },
  sc_heal: (s) => { [659, 784, 988, 1319].forEach((f, i) => { s.tone(f, f, 0.26, 'sine', 0.07, i * 0.07); s.tone(f * 2, f * 2, 0.2, 'triangle', 0.025, i * 0.07); }); },
};

/* ---------- BGM（曲） ----------
   - 場面が変わったら Bgm.set(名前)。前の曲が消えていき、次の曲が入ってくる。同じ名前なら、そのまま流しつづける
   - はじめて画面にさわるまでは、音を出せない（ブラウザの決まり）。さわったあとの Bgm.sync() で鳴りはじめる
   - 曲は、いる場面になってから読みこむ。くり返しは、曲のおわりから頭にもどるだけ
   - 効果音と同じ出口（WebAudio）から出す。スマホの消音スイッチや音量ボタンが、効果音と同じようにきく
   - 曲のファイルがない・読めない・HTMLファイルを直接ひらいている（file://）ときは、曲なしで遊べる */
const BGM_DIR = 'bgm/';
const BGM_GAIN = [0, 0.14, 0.3];                       // 曲の大きさ：OFF・小・大
const BGM_DUCK = 0.6;                                  // 戦闘シーンのあいだ、曲をこれだけ小さくする（効果音を前に出す）
const Bgm = {
  level: 2,                                            // 0=OFF 1=小 2=大（設定で変える）
  want: null,                                          // いまの場面で流したい曲
  cur: null,                                           // 鳴っている曲 { name, src, gain }
  loading: null, seq: 0, k: 1,
  raw: new Map(),                                      // 名前 → 読みこんだファイル（Promise）。同じ曲を、二度は取りに行かない
  bad: new Set(),                                      // 読めなかった曲
  usable() { return typeof fetch === 'function' && location.protocol !== 'file:'; },
  set(name) { this.want = name || null; this.sync(); },
  setLevel(v) { this.level = v; if (this.cur) this.fade(this.cur, this.target(), 0.2); this.sync(); },
  duck(on) { const k = on ? BGM_DUCK : 1; if (k === this.k) return; this.k = k; if (this.cur) this.fade(this.cur, this.target(), 0.3); },
  target() { return BGM_GAIN[this.level] * this.k; },
  fade(node, to, sec) {
    const g = node.gain.gain, t = Snd.ac.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec);
  },
  stop(sec) {
    const c = this.cur;
    if (!c) return;
    this.cur = null;
    try { this.fade(c, 0, sec); c.src.stop(Snd.ac.currentTime + sec + 0.05); } catch (e) { /* もう止まっている */ }
  },
  load(name) {
    let p = this.raw.get(name);
    if (!p) {
      p = fetch(BGM_DIR + name + '.mp3').then((r) => { if (!r.ok) throw new Error('bgm ' + r.status); return r.arrayBuffer(); });
      this.raw.set(name, p);
    }
    // 読みこんだファイルは取っておき、音に直したもの（大きい）は、鳴らしている1曲ぶんだけ持つ
    return p.then((ab) => new Promise((res, rej) => Snd.ac.decodeAudioData(ab.slice(0), res, rej)));
  },
  sync() {
    const ac = Snd.ac, name = this.level > 0 ? this.want : null;
    if (!ac) return;                                   // まだ画面にさわっていない
    if (this.cur && this.cur.name === name) return;
    if (!name || !this.usable() || this.bad.has(name)) { this.stop(0.5); return; }
    if (this.loading === name) return;
    const id = ++this.seq;
    this.loading = name;
    this.load(name).then((buf) => {
      if (id !== this.seq) return;                     // 読んでいる間に、べつの曲に変わった
      this.loading = null;
      if ((this.level > 0 ? this.want : null) !== name) { this.sync(); return; }
      this.stop(0.6);
      const src = ac.createBufferSource(), gain = ac.createGain();
      src.buffer = buf; src.loop = true;
      gain.gain.value = 0;
      src.connect(gain); gain.connect(ac.destination);
      src.start();
      this.cur = { name, src, gain };
      this.fade(this.cur, this.target(), 0.9);
    }).catch(() => {                                   // 曲が出せなくても、ゲームは続ける
      this.bad.add(name); this.raw.delete(name);
      if (id === this.seq) this.loading = null;
    });
  },
};
