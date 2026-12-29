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
  play(n) {
    if (!this.ac || this.ac.state !== 'running') return; const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a), r = 1 + (Math.random() - .5) * .12;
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
      case 'guling': N(.24, { f0: 400, f1: 1500, v: .25 }); break;
      case 'ko': T(900, 60, .9, { ty: 'triangle', v: .4 }); N(.4, { f0: 300, f1: 60, v: .8, dl: .7, ty: 'lowpass' }); break;
      case 'menang': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { T(f, f, .2, { ty: 'square', v: .12, dl: .3 + i * .12 }); T(f / 2, f / 2, .2, { ty: 'triangle', v: .22, dl: .3 + i * .12 }); }); break;
      case 'kalah': [392, 370, 349, 262].forEach((f, i) => T(f, f * .97, .34, { ty: 'sawtooth', v: .14, lp: 1100, dl: i * .3 })); break;
    }
  },
  /* pola 16 langkah; angka = semitone dari nada dasar, null = diam */
  songs: {
    menu: { bpm: 104, root: 50, prog: [0, 5, 7, 0], min: 0, bass: [0, , , 0, , , 7, , 0, , , 0, , 10, 7, ,], lead: [[12, , 16, , 19, , 16, , 14, , 12, , , , , ,], [17, , 16, , 14, , 12, , 16, , , , , , , ,]], k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
    m0: { bpm: 122, root: 45, prog: [0, 0, 5, 7], min: 1, bass: [0, , 0, , 12, , 0, 0, , 0, , 10, , 7, 10, ,], lead: [[12, , , 15, , , 17, , 19, , 17, , 15, , , ,], [, , 12, 15, , 12, , , 10, , 12, , , , , ,]], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.xx' },
    m1: { bpm: 132, root: 47, prog: [0, 3, 5, 7], min: 1, bass: [0, , , 0, , 7, 0, , 0, , , 0, 10, , 7, ,], lead: [[12, 12, , 15, , 12, , 19, , 17, , 15, , 12, , ,], [19, , 20, 19, , 17, , 15, , 17, , 12, , , , ,]], k: 'x...x..xx...x.x.', s: '....x..x....x..x', h: 'xxx.xxx.xxx.xxxx' },
    m2: { bpm: 142, root: 43, prog: [0, 0, 8, 7], min: 1, bass: [0, 0, , 0, , 0, 12, , 0, 0, , 0, 11, , 7, ,], lead: [[12, , 14, 15, , 19, , 20, 19, , 15, , 14, , 12, ,], [24, , 23, 20, , 19, , 15, , 14, , 15, 12, , , ,]], k: 'x.x.x..xx.x.x..x', s: '....x..x....x.xx', h: 'xxxxxxxxxxxxxxxx' }
  },
  music(n) { if (this.songName === n) return; this.songName = n; this.song = this.songs[n] || null; this.step = 0; if (this.ac) this.next = this.ac.currentTime + .08; },
  tick() {
    const a = this.ac, s = this.song; if (!a || !s || a.state !== 'running') return; if (this.next < a.currentTime - .3) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .14) {
      const i = this.step % 16, bar = Math.floor(this.step / 16), ch = s.prog[bar % 4], t = this.next, m = this.mus, hz = n => 440 * Math.pow(2, (n - 69) / 12), sp = 15 / s.bpm;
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
