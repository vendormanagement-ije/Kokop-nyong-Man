'use strict';
/* ===== Musik & efek suara, semuanya disintesis langsung (tanpa berkas audio) ===== */
const Snd = {
  ac: null, muted: false, song: null, step: 0, next: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') { const p = this.ac.resume(); if (p && p.catch) p.catch(() => { }); } return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = this.ac = new A(); this.out = a.createGain(); this.out.gain.value = this.muted ? 0 : .8;
    const cp = a.createDynamicsCompressor(); this.out.connect(cp); cp.connect(a.destination);
    this.mus = a.createGain(); this.mus.gain.value = .34; this.mus.connect(this.out); this.fx = a.createGain(); this.fx.gain.value = .75; this.fx.connect(this.out);
    const b = this.nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(() => this.tick(), 40);
  },
  tidur() { if (this.ac && this.ac.state === 'running') { const p = this.ac.suspend(); if (p && p.catch) p.catch(() => { }); } },
  mute(m) { this.muted = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : .8, this.ac.currentTime, .03); },
  tone(f0, f1, dur, o = {}) {
    if (!this.ac) return; const a = this.ac, t = o.t ?? a.currentTime + (o.dl || 0), os = a.createOscillator(), g = a.createGain();
    os.type = o.ty || 'sine'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const v = o.v ?? .3; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.at || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    os.connect(g); let n = g; if (o.lp) { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; g.connect(l); n = l; } n.connect(o.bus || this.fx); os.start(t); os.stop(t + dur + .05);
  },
  noise(dur, o = {}) {
    if (!this.ac) return; const a = this.ac, t = o.t ?? a.currentTime + (o.dl || 0), s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); s.buffer = this.nb; s.loop = true;
    f.type = o.ty || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f0 || 1500, t); f.frequency.exponentialRampToValueAtTime(o.f1 || o.f0 || 1500, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v ?? .3, t + (o.at || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(o.bus || this.fx); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  },
  /* nada panjang yang bertahan (gesek dan tiup), dua gergaji sedikit sumbang supaya tebal */
  panjang(f, dur, o = {}) {
    if (!this.ac) return; const a = this.ac, t = o.t ?? a.currentTime, g = a.createGain(), l = a.createBiquadFilter(), v = o.v ?? .1, at = Math.min(o.at || .08, dur * .4); l.type = 'lowpass'; l.frequency.setValueAtTime((o.lp || 1200) * .5, t); l.frequency.linearRampToValueAtTime(o.lp || 1200, t + at * 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + Math.max(at, dur * .7)); g.gain.linearRampToValueAtTime(0, t + dur); l.connect(g); g.connect(o.bus || this.fx);
    for (const d of [-6, 6]) { const s = a.createOscillator(); s.type = o.ty || 'sawtooth'; s.frequency.value = f; s.detune.value = d; s.connect(l); s.start(t); s.stop(t + dur + .05); }
  },
  /* suara mirip mulut: dua formant bergeser, mis. "mmm" ke "aaah"; F = [[f1 awal, akhir], [f2 awal, akhir]] */
  vokal(f0, f1, dur, F, o = {}) {
    if (!this.ac) return; const a = this.ac, t = a.currentTime + (o.dl || 0), os = a.createOscillator(), g = a.createGain(), v = o.v ?? .5; os.type = 'sawtooth'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (o.vib) { const l = a.createOscillator(), d = a.createGain(); l.frequency.value = o.vib; d.gain.value = f0 * .045; l.connect(d); d.connect(os.frequency); l.start(t); l.stop(t + dur + .05); }
    F.forEach(([p, q], i) => { const b = a.createBiquadFilter(), h = a.createGain(); b.type = 'bandpass'; b.Q.value = 5 + i * 3; b.frequency.setValueAtTime(p, t); b.frequency.exponentialRampToValueAtTime(q, t + dur * .55); h.gain.value = i ? .8 : 1.2; os.connect(b); b.connect(h); h.connect(g); });
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.05, dur * .3)); g.gain.setValueAtTime(v, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(this.fx); os.start(t); os.stop(t + dur + .05);
  },
  /* deru mesin gokart: nada naik mengikuti laju (0..1.4) */
  mesin(laju, hidup = 0) {
    if (!this.ac || !hidup && !this.ms) return; const a = this.ac, t = a.currentTime;
    if (!this.ms) { const o = a.createOscillator(), p = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), m = a.createGain(); o.type = 'sawtooth'; p.type = 'square'; m.gain.value = .45; f.type = 'lowpass'; g.gain.value = 0; o.connect(f); p.connect(m); m.connect(f); f.connect(g); g.connect(this.fx); o.start(); p.start(); this.ms = { o, p, f, g }; }
    const q = this.ms, hz = 46 + laju * 78; q.o.frequency.setTargetAtTime(hz, t, .06); q.p.frequency.setTargetAtTime(hz * .502, t, .06); q.f.frequency.setTargetAtTime(240 + laju * 520, t, .08); q.g.gain.setTargetAtTime(hidup ? .13 : 0, t, .08);
  },
  play(n, kv = 1) {
    if (!this.ac || this.ac.state !== 'running') return; const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a), V = (...a) => this.vokal(...a), CUP = (dl, h = 1, v = 1) => { N(.09, { f0: 900 * h, f1: 3600 * h, v: .4 * v, q: 5, at: .06, dl }); N(.06, { f0: 1900 * h, f1: 600, v: .75 * v, dl: dl + .09 }); T(1250 * h, 320 * h, .07, { v: .4 * v, dl: dl + .09 }); }, r = 1 + (Math.random() - .5) * .12;
    switch (n) {
      case 'air': N(.13, { f0: 2600 * r, f1: 900, v: .32, q: 1.2 }); T(700 * r, 260, .1, { v: .12 }); break;
      case 'sendal': T(260 * r, 640, .09, { ty: 'triangle', v: .32 }); N(.1, { f0: 700, f1: 2000, v: .2, dl: .03 }); break;
      case 'karet': T(420 * r, 180, .07, { ty: 'square', v: .11 }); T(900 * r, 400, .04, { v: .12 }); break;
      case 'gabus': T(210 * r, 70, .12, { v: .55 }); N(.05, { f0: 1800, v: .4 }); break;
      case 'bantal': T(150, 45, .28, { v: .7 }); N(.25, { f0: 500, f1: 120, v: .5 }); break;
      case 'gelembung': T(500 * r, 1300 * r, .07, { v: .2 }); break;
      case 'kena': N(.09, { f0: 1100, f1: 300, v: .55 }); T(320 * r, 90, .13, { ty: 'square', v: .16 }); break;
      case 'kepala': T(880, 1320, .1, { ty: 'triangle', v: .3 }); T(1320, 1760, .14, { ty: 'triangle', v: .22, dl: .06 }); N(.08, { f0: 900, v: .5 }); break;
      case 'kosong': T(1200, 900, .03, { ty: 'square', v: .06 }); break;
      case 'isi': N(.05, { f0: 3000, v: .2 }); T(500, 520, .05, { ty: 'square', v: .08, dl: .1 }); break;
      case 'siap': T(660, 700, .07, { ty: 'square', v: .09 }); T(990, 1000, .09, { ty: 'square', v: .09, dl: .06 }); break;
      case 'puff': N(.32, { f0: 1600, f1: 240, v: .32, q: .6 }); T(500, 1500, .13, { v: .1 }); break;
      case 'awas': T(780, 780, .08, { ty: 'square', v: .1 }); T(780, 780, .08, { ty: 'square', v: .1, dl: .12 }); break;
      case 'chup': N(.3, { f0: 500, f1: 3400, v: .42, q: 5, at: .2 }); T(240, 900, .26, { v: .3, at: .18 }); N(.09, { f0: 1700, f1: 500, v: .8, dl: .29 }); T(1100, 240, .09, { v: .42, dl: .29 }); break;
      case 'lempar': T(300, 760, .2, { v: .2 }); N(.07, { f0: 1500, v: .35, dl: .16 }); break;
      case 'aduh': T(520, 160, .3, { ty: 'sawtooth', v: .17, lp: 1300 }); N(.15, { f0: 500, v: .35 }); break;
      case 'woi': T(300, 430, .1, { ty: 'sawtooth', v: .18, lp: 1500 }); T(430, 250, .2, { ty: 'sawtooth', v: .18, lp: 1500, dl: .1 }); break;
      case 'ambil': [660, 880, 1175, 1568].forEach((f, i) => T(f, f, .12, { ty: 'triangle', v: .22, dl: i * .055 })); break;
      case 'klik': T(620, 880, .06, { ty: 'triangle', v: .25 }); break;
      case 'balon': T(480 * r, 760 * r, .08, { v: .2 }); break;
      case 'petir': N(1.3, { f0: 900, f1: 60, v: 1, q: .4, ty: 'lowpass' }); N(.08, { f0: 4000, v: .7 }); break;
      case 'klakson': for (const d of [0, .2]) { T(392, 392, .15, { ty: 'square', v: .13, dl: d }); T(494, 494, .15, { ty: 'square', v: .11, dl: d }); } break;
      /* --- jurus Kokop-nyong Man: masing-masing punya suara sendiri --- */
      case 'manjah': V(330, 400, .2, [[260, 320], [900, 1100]], { v: .6 }); V(430, 540, .24, [[320, 850], [1100, 1350]], { v: .7, dl: .2 }); V(600, 340, .62, [[420, 900], [2100, 1300]], { v: .75, dl: .44, vib: 7 }); [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => T(f, f, .22, { ty: 'triangle', v: .1, dl: .1 + i * .13 })); break;
      case 'manjahlepas': for (let i = 0; i < 5; i++) CUP(i * .18, 1 + i * .09, .9); [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => T(f, f, .3, { ty: 'triangle', v: .13, dl: i * .09 })); break;
      case 'ranjau': T(520, 150, .13, { ty: 'triangle', v: .4 }); T(420, 120, .13, { ty: 'triangle', v: .4, dl: .13 }); CUP(.26, .7, .8); for (const q of [.44, .54]) T(1650, 1650, .05, { ty: 'square', v: .08, dl: q }); break;
      case 'hujan': for (let i = 0; i < 4; i++) V(260 - i * 18, 190 - i * 14, .15, [[600, 850], [1100, 1250]], { v: .7, dl: i * .18 }); for (let i = 0; i < 9; i++) T(1900 - i * 150, 1250 - i * 110, .09, { v: .15, dl: .1 + i * .08 }); N(1.1, { f0: 5200, f1: 2200, v: .16, q: .6, at: .4 }); break;
      case 'tetes': T(1150 * r, 480 * r, .1, { v: .16 }); CUP(.05, 1.25 * r, .3); break;
      case 'sun': V(300 * r, 520 * r, .24, [[260, 700], [850, 1200]], { v: .55 }); CUP(.2, 1.05 * r); N(.25, { f0: 700, f1: 2300, v: .22, q: 1.5, at: .1, dl: .28 }); break;
      case 'melesat': for (let i = 0; i < 3; i++) V(430 + i * 40, 350 + i * 40, .11, [[320, 360], [2100, 2300]], { v: .7, dl: i * .13 }); N(.4, { f0: 500, f1: 3000, v: .38, q: 1.4, at: .2, dl: .3 }); break;
      case 'kepak': for (let i = 0; i < 6; i++) N(.06, { f0: 700, f1: 1500, v: .6, q: 1, dl: i * .09 }); V(620, 820, .3, [[600, 800], [1300, 1700]], { v: .7, dl: .3, vib: 9 }); break;
      case 'bayangan': T(180, 520, .55, { ty: 'triangle', v: .22, at: .4 }); T(190, 555, .55, { ty: 'triangle', v: .22, at: .4 }); V(210, 130, .5, [[350, 300], [800, 650]], { v: .5, dl: .35, vib: 6 }); break;
      case 'kokop': V(170, 330, .42, [[250, 380], [700, 800]], { v: .7 }); N(.42, { f0: 400, f1: 3200, v: .4, q: 5, at: .34 }); N(.1, { f0: 1700, f1: 450, v: .9, dl: .42 }); T(1100, 200, .11, { v: .5, dl: .42 }); V(420, 240, .4, [[500, 880], [950, 1250]], { v: .65, dl: .46 }); break;
      /* --- mode tembak-tembakan --- */
      case 'langkah': N(.05, { f0: 260 * r, v: .2, q: .8 }); T(110 * r, 60, .06, { v: .13 }); break;
      case 'larikaki': N(.06, { f0: 340 * r, v: .3, q: .8 }); T(130 * r, 58, .07, { v: .2 }); break;
      case 'dentum': T(120 * r, 38, .2, { v: .6 }); N(.12, { f0: 900, f1: 150, v: .45, q: .5 }); break;
      case 'tok': N(.05, { f0: 1700 * r, v: .3, q: 2 }); T(420 * r, 160, .06, { v: .2 }); break;
      case 'cipratair': N(.16, { f0: 2600 * r, f1: 900, v: .26, q: .8 }); T(900 * r, 420, .06, { v: .08 }); break;
      case 'kumur': for (let i = 0; i < 11; i++) { V(150 + (i % 3) * 26, 170 + (i % 2) * 30, .13, [[380, 620], [900, 1200]], { v: .5, dl: i * .13 }); N(.09, { f0: 700 + (i % 4) * 160, f1: 1500, v: .3, q: 4, dl: i * .13 + .03 }); } break;
      case 'semprot': N(2.2, { f0: 2600, f1: 900, v: .55, q: .7, at: .06 }); N(2, { f0: 700, f1: 420, v: .4, q: .8, at: .08 }); T(210, 120, .5, { ty: 'sawtooth', v: .22 }); for (let i = 0; i < 12; i++) T(700 + (i * 173) % 600, 260, .08, { v: .08, dl: .15 + i * .16 }); break;
      case 'byur': N(1.2, { f0: 3200, f1: 380, v: .7, q: .5 }); N(.7, { f0: 900, f1: 300, v: .5, q: .6, dl: .1 }); for (let i = 0; i < 7; i++) T(900 + i * 130, 300, .09, { v: .12, dl: .3 + i * .08 }); break;
      case 'desis': N(1.7, { f0: 5200, f1: 2600, v: .4, q: .6, at: .03 }); break;
      case 'cekikik': for (let i = 0; i < 6; i++) V(330 - i * 14, 290 - i * 14, .09, [[330, 340], [2100, 2200]], { v: .62 * kv, dl: i * .115 }); break;
      case 'sedot': N(1.35, { f0: 260, f1: 2600, v: .55, q: 4, at: .7 }); V(120, 210, 1.1, [[260, 420], [650, 900]], { v: .6, vib: 17 }); for (let i = 0; i < 6; i++) T(240 + i * 40, 90, .12, { v: .3, dl: .3 + i * .15 }); break;
      case 'plop': T(180, 1250, .09, { v: .7 }); N(.09, { f0: 1500, f1: 500, v: .85, dl: .07 }); N(.55, { f0: 3000, f1: 900, v: .3, q: .7, dl: .12 }); for (let i = 0; i < 4; i++) T(1100 - i * 120, 480, .07, { v: .16, dl: .2 + i * .11 }); break;
      case 'rem': N(.55, { f0: 2600, f1: 1500, v: .4, q: 9 }); T(1250, 820, .5, { ty: 'triangle', v: .14 }); break;
      case 'turbo': N(.7, { f0: 500, f1: 4200, v: .4, q: .8, at: .12 }); T(180, 720, .55, { ty: 'sawtooth', v: .16, lp: 1600 }); break;
      case 'tabrak': N(.35, { f0: 1400, f1: 180, v: .8, q: .5 }); T(170, 45, .3, { v: .7 }); T(920, 500, .16, { ty: 'square', v: .1, dl: .05 }); break;
      case 'ledak': N(.06, { f0: 5000, v: .8, q: .4 }); N(.9, { f0: 1500 * r, f1: 55, v: 1, q: .4, ty: 'lowpass' }); T(130 * r, 28, .65, { v: .95 }); T(75, 30, .4, { ty: 'square', v: .3, lp: 300, dl: .03 }); N(.6, { f0: 3200, f1: 700, v: .13, q: 3, dl: .22 }); break;
      case 'rudal': N(.75, { f0: 700, f1: 3600, v: .5, q: .9, at: .05 }); T(220, 1150, .6, { ty: 'sawtooth', v: .13, lp: 2400 }); T(110, 50, .2, { v: .6 }); break;
      case 'bakso': T(300 * r, 85, .07, { v: .5 }); N(.04, { f0: 2300 * r, v: .36 }); break;
      case 'kunci': T(740, 760, .06, { ty: 'square', v: .1 }); T(1110, 1130, .06, { ty: 'square', v: .1, dl: .07 }); N(.06, { f0: 3400, v: .35, q: 5, dl: .14 }); T(1480, 1500, .12, { ty: 'square', v: .1, dl: .15 }); break;
      case 'oli': for (let i = 0; i < 4; i++) T(190 + i * 45, 85, .12, { v: .4, dl: i * .07 }); N(.35, { f0: 700, f1: 200, v: .45, q: .7 }); break;
      case 'monster': V(95, 150, 1.1, [[300, 780], [700, 1150]], { v: .95, vib: 24 }); T(70, 150, .9, { ty: 'sawtooth', v: .4, lp: 520, at: .15 }); T(74, 140, .9, { ty: 'square', v: .22, lp: 420, at: .15 }); N(.9, { f0: 200, f1: 900, v: .4, q: 2, at: .4 }); for (const q of [0, .22, .44]) T(620, 620, .1, { ty: 'square', v: .1, dl: q }); break;
      case 'monsterlepas': T(420, 60, .5, { ty: 'sawtooth', v: .35, lp: 900 }); N(.5, { f0: 400, f1: 2600, v: .55, q: 1 }); break;
      case 'mental': T(140, 760, .16, { ty: 'triangle', v: .45 }); T(760, 260, .3, { ty: 'triangle', v: .3, dl: .16 }); break;
      case 'wus': N(.26, { f0: 500, f1: 2500 * r, v: .36, q: 1.4, at: .12 }); break;
      case 'ciut': N(.24, { f0: 2300 * r, f1: 1700, v: .17, q: 11 }); T(1150 * r, 900, .22, { ty: 'triangle', v: .05 }); break;
      case 'jegluk': T(120, 38, .16, { v: .8 }); N(.12, { f0: 420, v: .55 }); T(95, 40, .14, { v: .6, dl: .12 }); break;
      case 'kucing': T(620, 980, .13, { ty: 'sawtooth', v: .13, lp: 2200, at: .04 }); T(980, 520, .26, { ty: 'sawtooth', v: .13, lp: 2000, dl: .12 }); break;
      case 'ayam': for (const q of [0, .1, .2]) T(680 * r, 980, .07, { ty: 'square', v: .08, lp: 2600, dl: q }); T(900, 1350, .2, { ty: 'square', v: .09, lp: 2800, dl: .3 }); break;
      case 'bebek': for (const q of [0, .17]) T(430 * r, 300, .12, { ty: 'sawtooth', v: .22, lp: 1500, dl: q }); break;
      case 'soang': for (const q of [0, .2]) { T(330 * r, 540, .08, { ty: 'sawtooth', v: .22, lp: 2000, dl: q }); T(540, 290, .12, { ty: 'sawtooth', v: .22, lp: 1700, dl: q + .07 }); } break;
      case 'kambing': for (let i = 0; i < 6; i++) T(430 + i % 2 * 55, 400, .07, { ty: 'sawtooth', v: .17, lp: 1600, dl: i * .065 }); break;
      case 'sapi': T(105, 165, .3, { ty: 'sawtooth', v: .32, lp: 620, at: .1 }); T(165, 88, .6, { ty: 'sawtooth', v: .32, lp: 560, dl: .28, at: .04 }); break;
      case 'lompat': T(260, 620, .18, { ty: 'triangle', v: .3 }); break;
      case 'guling': N(.24, { f0: 400, f1: 1500, v: .25 }); break;
      case 'ko': T(900, 60, .9, { ty: 'triangle', v: .4 }); N(.4, { f0: 300, f1: 60, v: .8, dl: .7, ty: 'lowpass' }); break;
      case 'menang': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { T(f, f, .2, { ty: 'square', v: .12, dl: .3 + i * .12 }); T(f / 2, f / 2, .2, { ty: 'triangle', v: .22, dl: .3 + i * .12 }); }); break;
      case 'kalah': [392, 370, 349, 262].forEach((f, i) => T(f, f * .97, .34, { ty: 'sawtooth', v: .14, lp: 1100, dl: i * .3 })); break;
    }
  },
  /* pola 16 langkah; angka = semitone dari nada dasar, null = diam */
  songs: {
    menu: { bpm: 104, root: 50, prog: [0, 5, 7, 0], min: 0, bass: [0, , , 0, , , 7, , 0, , , 0, , 10, 7, ,], lead: [[12, , 16, , 19, , 16, , 14, , 12, , , , , ,], [17, , 16, , 14, , 12, , 16, , , , , , , ,]], k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
    /* tampilan awal: megah dan tegang, ala cuplikan film laga */
    judul: { bpm: 100, root: 50, dram: 1, kord: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]], gesek: [0, 0, 7, 0, 0, 12, 0, 7, 0, 0, 7, 0, 12, 0, 7, 10], k: ['x.....x.x.......', 'x.....x.x...x.xx'],
      lead: [[0, , , , , , 3, , 7, , , , , , , ,], [8, , , , , , 7, , 3, , , , 5, , , ,], [5, , , , , , 8, , 12, , , , , , , ,], [11, , , , , , , , 7, , , , 4, , , ,], [12, , , , , , 15, , 14, , 12, , , , , ,], [15, , , , , , 12, , 8, , , , 10, , , ,], [12, , , , 10, , 8, , 5, , , , 8, , , ,], [7, , , , 11, , , , 14, , , , , , , ,]] },
    balap: { bpm: 154, root: 45, prog: [0, 0, 5, 3], min: 0, bass: [0, , 12, 0, , 12, 0, , 0, , 12, 0, 7, , 10, ,], lead: [[12, , 12, 16, , 19, , 16, 21, , 19, , 16, , 14, ,], [24, , 21, , 19, , 16, , 14, 16, , 19, , , , ,]], k: 'x..xx...x..xx...', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx' },
    m0: { bpm: 122, root: 45, prog: [0, 0, 5, 7], min: 1, bass: [0, , 0, , 12, , 0, 0, , 0, , 10, , 7, 10, ,], lead: [[12, , , 15, , , 17, , 19, , 17, , 15, , , ,], [, , 12, 15, , 12, , , 10, , 12, , , , , ,]], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.xx' },
    m1: { bpm: 132, root: 47, prog: [0, 3, 5, 7], min: 1, bass: [0, , , 0, , 7, 0, , 0, , , 0, 10, , 7, ,], lead: [[12, 12, , 15, , 12, , 19, , 17, , 15, , 12, , ,], [19, , 20, 19, , 17, , 15, , 17, , 12, , , , ,]], k: 'x...x..xx...x.x.', s: '....x..x....x..x', h: 'xxx.xxx.xxx.xxxx' },
    m2: { bpm: 142, root: 43, prog: [0, 0, 8, 7], min: 1, bass: [0, 0, , 0, , 0, 12, , 0, 0, , 0, 11, , 7, ,], lead: [[12, , 14, 15, , 19, , 20, 19, , 15, , 14, , 12, ,], [24, , 23, 20, , 19, , 15, , 14, , 15, 12, , , ,]], k: 'x.x.x..xx.x.x..x', s: '....x..x....x.xx', h: 'xxxxxxxxxxxxxxxx' }
  },
  music(n) { if (this.songName === n) return; this.songName = n; this.song = this.songs[n] || null; this.step = 0; if (this.ac) this.next = this.ac.currentTime + .08; },
  /* satu langkah musik dramatis: genderang besar, gesek cepat, paduan nada panjang, dan terompet */
  dramatis(s, i, bar, t, sp) {
    const m = this.mus, hz = n => 440 * Math.pow(2, (n - 69) / 12), K = s.kord[bar % 4], r = K[0], k = s.k[bar % 2][i], L = s.lead[bar % s.lead.length], n = L[i], q = bar % 4 === 3;
    if (k === 'x') { this.tone(105, 40, .42, { t, v: i ? .6 : .95, bus: m }); this.noise(.16, { t, f0: 420, f1: 120, v: .5, q: .6, bus: m }); }
    if (!i && bar % 4 === 0) { this.noise(1.9, { t, f0: 6500, f1: 3200, ty: 'highpass', v: .2, bus: m }); this.tone(62, 34, 1.3, { t, v: .9, bus: m }); }
    if (q && i > 7) this.noise(.1, { t, f0: 1700, v: .06 + (i - 8) * .035, q: .8, bus: m });
    const g = hz(s.root + r + s.gesek[i] - (s.gesek[i] === 10 && K[1] - r === 4 ? 1 : 0)); this.tone(g, g, sp * .95, { t, ty: 'sawtooth', v: i % 4 ? .13 : .22, lp: 1500, bus: m }); if (i % 2 === 0) this.tone(g / 2, g / 2, sp * 1.6, { t, ty: 'sawtooth', v: .26, lp: 480, bus: m });
    if (!i) for (const x of K) this.panjang(hz(s.root + 12 + x), sp * 16.4, { t, at: .3, v: .055, lp: 1300, bus: m });
    if (n != null) { let d = 1; while (i + d < 16 && L[i + d] == null) d++; const f = hz(s.root + 12 + n), w = sp * d * .98; this.panjang(f, w, { t, at: .05, v: .13, lp: 1900, bus: m }); this.panjang(f / 2, w, { t, at: .06, v: .1, lp: 900, bus: m }); }
  },
  tick() {
    const a = this.ac, s = this.song; if (!a || !s || a.state !== 'running') return; if (this.next < a.currentTime - .3) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .14) {
      const i = this.step % 16, bar = Math.floor(this.step / 16), t = this.next, m = this.mus, hz = n => 440 * Math.pow(2, (n - 69) / 12), sp = 15 / s.bpm; if (s.dram) { this.dramatis(s, i, bar, t, sp); this.next += sp; this.step++; continue; } const ch = s.prog[bar % 4];
      if (s.k[i] === 'x') { this.tone(130, 46, .16, { t, v: .85, bus: m }); }
      if (s.s[i] === 'x') { this.noise(.11, { t, f0: 1900, v: .4, bus: m }); this.tone(330, 190, .08, { t, ty: 'triangle', v: .3, bus: m }); }
      if (s.h[i] === 'x') this.noise(.035, { t, f0: 7500, ty: 'highpass', v: i % 4 === 2 ? .2 : .1, bus: m });
      const b = s.bass[i]; if (b != null) this.tone(hz(s.root - 12 + ch + b), hz(s.root - 12 + ch + b), sp * 1.7, { t, ty: 'sawtooth', v: .42, lp: 520, bus: m });
      if (i % 4 === 2) for (const q of [0, s.min ? 3 : 4, 7]) this.tone(hz(s.root + 12 + ch + q), hz(s.root + 12 + ch + q), sp * 1.1, { t, ty: 'square', v: .075, lp: 2200, bus: m });
      const l = s.lead[Math.floor(bar / 1) % 2][i]; if (l != null && bar % 8 > 1) { this.tone(hz(s.root + 12 + l), hz(s.root + 12 + l), sp * 1.9, { t, ty: 'triangle', v: .3, bus: m }); this.tone(hz(s.root + 24 + l), hz(s.root + 24 + l), sp * 1.2, { t, ty: 'square', v: .035, bus: m }); }
      this.next += sp; this.step++;
    }
  }
};
