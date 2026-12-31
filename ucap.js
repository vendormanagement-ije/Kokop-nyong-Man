'use strict';
/* ============================================================
   SUARA BICARA: narator, nama jurus, dan celetukan dari rekaman berbahasa Indonesia (suara.js).
   suara.js dimuat belakangan supaya permainan cepat terbuka. Kalimat yang tidak punya
   rekaman hanya tampil sebagai tulisan; suara robot bawaan perangkat tidak dipakai.
   ============================================================ */
const Ucap = {
  akhir: 0, sampai: 0, siapaKini: '', kini: null, sumber: null, antre: null, simpan: new Map(),
  /* putar = laju putar (di bawah 1: lebih berat dan besar), keras, gema */
  gaya: {
    narator: { putar: 1, keras: 1.5 }, kokop: { putar: .88, keras: 1.45 }, jurus: { putar: .84, keras: 1.65, gema: 1 }, gombal: { putar: .93, keras: 1.4 }, rudiee: { putar: .97, keras: 1.55 }, hero: { putar: 1, keras: 1.4 }, warga: { putar: 1.07, keras: 1.35 }, mbak: { putar: 1, keras: 1.4 },
    judul: { putar: .86, keras: 1.9, gema: 1 }, h0: { putar: 1 }, h1: { putar: 1.03 }, h2: { putar: 1.02 }, h3: { putar: .97 }, h4: { putar: 1 }, h5: { putar: .88, gema: 1 }, h6: { putar: 1.06 }, h7: { putar: 1.08 }, h8: { putar: .92 }
  },
  cari(s, n) { const D = window.SUARA; if (!D) return null; const i = D.teks[n + '|' + s] ?? D.teks['|' + s]; return i === undefined ? null : i; },
  lama(i) { return SUARA.klip[i].length * .75 / SUARA.bita; },
  buka() { },
  bicara() { return !!this.antre || performance.now() < this.sampai; },
  diam() { this.kini = null; this.antre = null; this.sampai = 0; this.siapaKini = ''; if (this.sumber) { try { this.sumber.stop(); } catch (e) { } this.sumber = null; } },
  /* di film, percakapan menunggu narator selesai supaya tidak ada kalimat terpotong */
  tiap() { if (this.antre && performance.now() >= this.sampai) { const q = this.antre; this.antre = null; this.kata(...q); } },
  kata(s, o = {}) {
    if (Save.d.bisu || Save.d.bisuUcap || !Snd.ac) return; const n = o.siapa || 'kokop', g = this.gaya[n] || this.gaya.hero, utama = n === 'jurus' || n === 'narator' || n === 'rudiee' || o.utama, t = performance.now(), film = scr === 'film';
    if (film && n !== 'narator' && this.bicara()) { if (!this.antre) this.antre = [s, o]; return; } if (!utama && (this.bicara() || !o.sela && t - this.akhir < 1500)) return;
    const i = this.cari(s, n); if (i === null) return; const laju = g.putar * (utama ? 1 : rand(.98, 1.025)), tiket = {}; this.diam(); this.akhir = t; this.siapaKini = n; this.kini = tiket; this.sampai = t + this.lama(i) / laju * 1000 + 60;
    const b = this.simpan.get(i); if (b) { this.simpan.delete(i); this.simpan.set(i, b); this.putar(b, laju, g); return; }
    this.urai(i).then(b => { if (this.kini === tiket) this.putar(b, laju, g); }).catch(() => { if (this.kini === tiket) this.sampai = 0; });
  },
  urai(i) {
    const s = atob(SUARA.klip[i]), d = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) d[k] = s.charCodeAt(k);
    return new Promise((ya, tidak) => { const p = Snd.ac.decodeAudioData(d.buffer, ya, tidak); if (p && p.catch) p.catch(() => { }); }).then(b => { this.simpan.set(i, b); if (this.simpan.size > 36) this.simpan.delete(this.simpan.keys().next().value); return b; });
  },
  /* teriakan nama permainan; klipnya di judul.js supaya siap sebelum suara.js selesai dimuat */
  judul() {
    if (Save.d.bisu || Save.d.bisuUcap || !Snd.ac || typeof JUDUL_KLIP === 'undefined') return; const s = atob(JUDUL_KLIP), d = new Uint8Array(s.length), tiket = {}; for (let k = 0; k < s.length; k++) d[k] = s.charCodeAt(k); this.diam(); this.siapaKini = 'judul'; this.kini = tiket; this.sampai = performance.now() + 2500;
    const p = Snd.ac.decodeAudioData(d.buffer, b => { if (this.kini === tiket) this.putar(b, this.gaya.judul.putar, this.gaya.judul); }, () => { this.sampai = 0; }); if (p && p.catch) p.catch(() => { });
  },
  redam() { if (!Snd.ac || !Snd.mus) return; const a = Snd.mus.gain, w = Snd.ac.currentTime; a.cancelScheduledValues(w); a.setTargetAtTime(.1, w, .05); a.setTargetAtTime(.34, w + Math.max(0, this.sampai - performance.now()) / 1000, .25); },
  putar(b, laju, g) {
    if (Snd.ac.state !== 'running') { this.sampai = 0; return; } const a = Snd.ac, x = a.createBufferSource(), v = a.createGain(); x.buffer = b; x.playbackRate.value = laju; v.gain.value = g.keras || 1.5; x.connect(v); v.connect(Snd.out);
    if (g.gema) { const d = a.createDelay(.5), f = a.createGain(); d.delayTime.value = .12; f.gain.value = .26; v.connect(d); d.connect(f); f.connect(d); f.connect(Snd.out); }
    x.start(); this.sumber = x; this.sampai = performance.now() + b.duration / laju * 1000; this.redam();
  }
};
