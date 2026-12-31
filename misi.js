'use strict';
/* ============================================================
   MISI: tiga jagoan digantung terbalik dengan TALI BIBIR RUDIEE di sudut kantor.
   Bebaskan ketiganya (dekati, atau tembak talinya), barulah Rudiee bisa dikalahkan.
   Sebelum tumbang dia berubah jadi monster besar dengan JURUS SEMBURAN ASAP JIGONG KOKOP.
   ============================================================ */
const KT_TERIMA = ['Terima kasih! Gua udah jijik banget kena bibir Rudiee yang lengket, basah, dan bau jigong ini!', 'Akhirnya lepas dari bibir lembek dan lembap ini!', 'Dari tadi dong dilepasin! Badan gua udah bau jigong naga, nih!'];
const LAMA_TERIMA = [8.8, 5.6, 7.2], TINGGI_T = 3.25, SK_BOS = 1.72, BATAS_T = .12;
const RUANG_T = [[0, 0, 9, 7.5], [9, 0, 10, 7.5], [19, 0, 10, 7.5], [29, 0, 15, 8.5], [29, 8.5, 15, 11.8], [29, 20.3, 15, 9.7], [44, 0, 18, 10], [44, 10, 18, 11], [44, 21, 18, 9], [0, 7.5, 29, 22.5], [0, 30, 29, 10], [29, 30, 15, 10], [44, 30, 18, 10]];
const HIJAU_A = [[.45, .78, .16], [.58, .88, .24], [.34, .62, .12]];
const LOOK_BOS = { ...KOKOP, skin: '#93bd55', lip: '#e2436d', top: '#6b5a86', inner: '#2a3a1c', cape: '#6d1fa3', lens: '#3d7a12', lens2: '#d6ff4a', minPucker: 1.05 };
/* terikat: tangan rapat di badan, meronta-ronta */
ANIM.gantung = (r, t) => ({ hx: S(t * 5) * 5, hy: 2, lean: S(t * 5) * .07, head: S(t * 5 + 1) * .2, aLs: .12, aLe: .1, aRs: -.12, aRe: -.1, fLx: 9 + S(t * 11) * 4, fRx: -9 + S(t * 11) * 4, open: .55 + S(t * 9) * .3, brow: 1, eye: 1.3, turn: .12, f: 18, z: .6 });

/* ---------- menaruh tawanan ---------- */
const pilihTawanan = hi => HEROES.map((h, i) => [Math.random(), i]).filter(q => q[1] !== hi).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]);
const sisaT = () => G.tawanan ? G.tawanan.filter(o => o.st === 'gantung').length : 0;
let SUDUT_T = null;
/* sudut tiap ruang yang bisa didatangi dan lapang sampai atap */
function sudutKantor() {
  if (SUDUT_T) return SUDUT_T; const L = []; RUANG_T.forEach(([x, z, w, d], n) => { for (const i of [0, 1]) for (const j of [0, 1]) { const X = x + (i ? w - 1.1 : 1.1), Z = z + (j ? d - 1.1 : 1.1), c = selBebas(PTJ.a, X, Z), p = titik(c); if (PTJ.a[c] || Math.hypot(p[0] - X, p[1] - Z) > 2.2) continue; if ([[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(q => sinar(p[0] + q[0], 1.2, p[1] + q[1], 0, 1, 0, 3)[0] < 2.4)) continue; if ([0, 1, 2, 3].some(a => sinar(p[0], 1.7, p[1], S(a * Math.PI / 2), 0, -C(a * Math.PI / 2), 1)[0] < .5)) continue; L.push([p[0], p[1], n]); } });
  return SUDUT_T = L;
}
function siapkanTawanan(L) {
  const g = G, h = g.hero, P = []; g.tawanan = []; g.asap = []; g.bebas = 0; g.sesak = 0; g.tolongT = 7;
  L.forEach((hi, k) => { const jr = p => Math.hypot(p[0] - h.x, p[1] - h.z), Q = sudutKantor().filter(p => jr(p) > 9 && !P.some(q => q[2] === p[2])), dkt = Q.filter(p => P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 13) && (k ? jr(p) < 44 : jr(p) < 19)), p = pick(dkt.length ? dkt : Q); P.push(p); const r = RUANG_T[p[2]]; g.tawanan.push(new Tokoh(HEROES[hi].tampil, { hi, nama: HEROES[hi].nama, x: p[0], z: p[1], y: TINGGI_T, putar: Math.PI, hadap: Math.atan2(r[0] + r[2] / 2 - p[0], -(r[1] + r[3] / 2 - p[1])), anim: 'gantung', st: 'gantung', u: 0, tali: 1, sd: k * 2.1 })); });
}
function updTawanan(dt) {
  const g = G, h = g.hero; if (!g.kabarT && g.pt > .25) { g.kabarT = 1; Ucap.kata('Tiga jagoan digantung Rudiee di sudut kantor! Bebaskan mereka!', { siapa: 'narator' }); }
  for (const o of g.tawanan) {
    if (o.st !== 'gantung') continue; o.kedut = Math.max(0, (o.kedut || 0) - dt * 2); o.putar = Math.PI + S(g.t * 1.9 + o.sd) * .07 + S(g.t * 13) * .1 * o.kedut; const d = jarakHero(o); if (d < 25) o.hadap += bedaSudut(arahKe(o, h), o.hadap) * Math.min(1, dt * 4); o.langkah(dt); if (g.phase !== 'main' || g.laga) continue;
    if (d < 9 && Math.random() < dt * 5) Pk.tambah({ x: o.x + rand(-.2, .2), y: rand(1.5, 3.3), z: o.z + rand(-.2, .2), g: 6, l: .8, s0: .05, s1: .035, sel: 'tetes' });
    const dekat = d < 2.1 && terlihat(o.x, 1.7, o.z, h.x, 1.6, h.z); if (dekat) { if (!o.u) Snd.play('ciut'); o.u += dt / 1.15; o.kedut = 1; if (Math.random() < dt * 12) Pk.sebar(2, o.x, 2.4, o.z, 2, () => ({ sel: 'tetes', g: 8, l: .6, s0: .06, s1: .03 }), 1); } else o.u = Math.max(0, o.u - dt * .8);
    if (o.u >= 1 || o.tali <= 0) { bebaskan(o); return; }
  }
  if (g.phase === 'main' && (g.tolongT -= dt) < 0) { const o = g.tawanan.find(q => q.st === 'gantung' && jarakHero(q) < 15); g.tolongT = o ? 13 : 2; if (o) { Ucap.kata('Tolong! Gua digantung terbalik!', { siapa: 'warga' }); if (terlihat(o.x, 2, o.z, h.x, 1.6, h.z)) kata3('TOLOOONG!', o.x, 1.25, o.z, 62, '#ff5a8a'); } }
}
/* tali bibirnya ditembak: makin besar senjatanya, makin cepat putus */
function kenaTawanan(o, b, p) { const g = G; if (o.st !== 'gantung') return; g.hitN++; g.tanda = 1; o.kedut = 1; o.tali -= b.rh ? 1 : clamp(g.w.cd / .8, .13, .5); Snd.play('karet'); Snd.play('tetes'); Pk.sebar(6, p[0], p[1], p[2], 2.4, () => ({ sel: 'tetes', g: 8, l: .6, s0: .06, s1: .03 }), 1); }
function bebaskan(o) {
  const g = G, n = g.bebas++, S1 = g.tawanan.length, akhir = () => { jadiWarga(o); g.hero.hp = Math.min(ATUR.nyawa, g.hero.hp + 1); tambahS(1000); Snd.play('ambil'); const s = sisaT(); umumkan(s ? `BEBAS ${S1 - s} DARI ${S1}! NYAWA +1` : 'SEMUA BEBAS! HAJAR RUDIEE!', s ? '#8fe08a' : '#ffd23f', 88, true); };
  o.st = 'lepas'; getar(80); if (bolehAdegan('sandera')) { mulaiLaga('sandera', { o, n: n % 3, habis: akhir }); return; }
  o.putar = 0; o.y = 0; Snd.play('plop'); Snd.play('jegluk'); Pk.sebar(20, o.x, 1.6, o.z, 3, () => ({ sel: 'tetes', g: 9, l: .8, s0: .07, s1: .04 }), 1.5); Ucap.kata(KT_TERIMA[n % 3], { siapa: 'h' + o.hi, sela: true, utama: true }); akhir();
}
/* sesudah bebas, dia kembali bekerja seperti rekan yang lain */
function jadiWarga(o) { const g = G; g.tawanan = g.tawanan.filter(q => q !== o).concat([{ st: 'bebas', hi: o.hi, tampak: false }]); const p = KTR.pekerja.filter(q => !g.warga.some(w => w.rumah === q)).sort((a, b) => Math.hypot(a[0] - o.x, a[1] - o.z) - Math.hypot(b[0] - o.x, b[1] - o.z))[0] || [12.6, 9.4, 0]; Object.assign(o, { putar: 0, y: 0, rumah: p, st: 'lega', t: 1.4, anim: 'lega', luas: [480, 540, 240, 495], luas0: null, jalur: null, tampak: true, umur: 99, basah: .25 }); g.warga.push(o); }

/* ---------- nyawa Rudiee ditahan sampai tawanan bebas, lalu dia berubah ---------- */
/* kembalikan: 0 = lanjut, 1 = tumbang, 2 = baru saja berubah */
function jagaNyawa() {
  const g = G, v = g.v, n = sisaT(); if (g.bos) { if (!g.bolehBos) { const b = v.max * BATAS_T; if (v.hp <= b) { v.hp = b; if (g.t - (g.tahanT ?? -99) > 9) { g.tahanT = g.t; if (v.st !== 'oleng') { oleng(3.2); kata3('KEHABISAN NAPAS!', v.x, 3, v.z, 70, '#a8f04a'); } const m = Math.max(aktifZ().length, ZOM_MIN - (g.sadarZ || 0)); umumkan(`HENTIKAN ${m} ZOMBIE DULU!`, '#a8f04a', 88, true); Ucap.kata('Hentikan empat zombie dulu, baru monsternya bisa tumbang!', { siapa: 'narator', utama: true }); } } return 0; } return v.hp <= 0 ? 1 : 0; }
  if (n) { const b = v.max * BATAS_T; if (v.hp <= b) { v.hp = b; if (g.t - (g.tahanT ?? -99) > 11) { g.tahanT = g.t; umumkan(`BEBASKAN ${n} JAGOAN DULU!`, '#ff8fb0', 88, true); Ucap.kata('Bebaskan dulu teman-temanmu, kalau bisa!', { siapa: 'kokop', utama: true }); } } return 0; }
  if (v.hp <= 0) { v.hp = 1; jadiMonster(); return 2; } return 0;
}
function jadiMonster() {
  const g = G, v = g.v; if (v.duo) lepasKorban(true); else if (v.korban) { v.korban.diincar = 0; v.korban = null; } const p = titik(selBebas(PTJ.a, v.x, v.z)); Object.assign(v, { x: p[0], z: p[1], y: 0, jalur: null, sub: null, st: 'ejek', t: .6, poise: 0, hujam: 0, kertasT: 0, kopiT: 0, jurusT: .3, bosN: 0, luka: 0 }); v.rig.keseleo = 0; v.rig.damage = 0; g.bos = 1; g.bibir.length = g.zona.length = 0; g.decoy.forEach(d => d.t = 0); v.max = Math.round(ATUR.darah * .68 * (1 - .1 * g.mudah) * (1 + Math.min(.4, (g.ronde - 1) * .06)));
  const jadi = () => { ubahBadan(); v.skala = SK_BOS; v.hp = v.max; g.bh = 0; umumkan('KALAHKAN MONSTER RUDIEE!', '#a8f04a', 88, true); }; g.hero.hp = ATUR.nyawa; if (bolehAdegan('ubah')) mulaiLaga('ubah', { habis: jadi }); else { Ucap.kata('Cukup! Sekarang lihat wujud asliku!', { siapa: 'kokop', sela: true, utama: true }); Snd.play('monster'); jadi(); }
}
function ubahBadan(balik) { const v = G.v; if (!!v.monster === !balik) return; v.monster = !balik; v.gemuk = balik ? 1 : 1.2; v.look = balik ? KOKOP : LOOK_BOS; const d = v.rig.d; v.rig = new Rig(v.look); v.rig.play(v.anim); v.rig.snap(); v.rig.d = d; v.umur = 99; }
/* luka pada monster: susah dibuat pusing, tapi bisa tersedak saat menarik napas */
function lukaMonster(d, kepala, bom) {
  const v = G.v; if (v.st === 'oleng') return; if (v.st === 'jurus' && v.sub === 'asap' && !v.lepas && v.bosN > 1) { v.tersedak = (v.tersedak || 0) + d * (kepala ? 1.4 : .7); if (v.tersedak > 9 + sulit() * 4) { v.tersedak = 0; oleng(2.2); kata3('TERSEDAK ASAPNYA SENDIRI! +300', v.x, 3, v.z, 78, '#a8f04a', { l: 1.4 }); tambahS(300); Snd.play('desis'); } return; } v.tersedak = 0; if (bom || v.poise > 26) oleng(bom ? 1.4 : 1);
}
function updMonster(dt) {
  const g = G, v = g.v, h = g.hero, d = jarakHero(v), sl = sulit(), lelah = !g.bolehBos && v.hp <= v.max * BATAS_T + .01; v.y = 0; if (lelah && v.st !== 'jurus') v.jurusT += dt * .6; /* menunggu zombienya habis: ngos-ngosan */ v.skala = damp(v.skala || 1, SK_BOS, 3, dt); ubahBadan(); if (Math.random() < dt * [16, 12, 8, 6][KUAL]) Pk.tambah({ x: v.x + rand(-.8, .8), y: rand(.2, 2.6), z: v.z + rand(-.5, .5), vy: rand(.3, .8), l: rand(.7, 1.3), s0: .15, s1: .55, c: pick(HIJAU_A), a: .38, sel: 'asap', vr: rand(-1, 1) });
  switch (v.st) {
    case 'jurus': updJurus(dt); break;
    case 'oleng': v.anim = 'pusing'; v.sp = 0; if (Math.random() < dt * 9) { const a = g.t * 7; Pk.tambah({ x: v.x + C(a) * .7, y: 3.2, z: v.z + S(a) * .7, l: .5, s0: .14, s1: .08, sel: 'bintang', vr: 5 }); } if (v.t <= 0) { v.st = 'kejar'; v.poise = 0; } break;
    case 'ejek': v.anim = 'ejek'; v.sp = 0; v.hadap += bedaSudut(arahKe(v, h), v.hadap) * dt * 6; if (v.t <= 0) v.st = 'kejar'; break;
    default: { v.st = 'kejar'; v.ulang = (v.ulang || 0) - dt; if (v.ulang < 0 || !v.jalur) { v.ulang = .5; tuju(v, h.x, h.z); } if (d > 2.6 || !v.terlihat) { v.anim = 'run'; susuri(v, (lelah ? .8 : 1.35 + sl * .4 + kejam() * .25) * (1 - g.mudah * .07), dt); v.sp = 1.15; v.langkahT = (v.langkahT || 0) - dt; if (v.langkahT < 0) { v.langkahT = .72; if (d < 14) { g.goyang = Math.max(g.goyang, .5 - d * .022); Snd.play('jegluk', clamp(.7 - d / 22, .1, .6)); } } } else { v.anim = 'hadang'; v.sp = 0; v.hadap += bedaSudut(arahKe(v, h), v.hadap) * dt * 8; } if (v.jurusT < 0 && v.terlihat && d < 17) jurus(); else if (d < 1.75 && h.inv <= 0) { lukai('DITABRAK MONSTER!', v, false, 2); v.st = 'ejek'; v.t = 1; } }
  } v.langkah(dt);
}

/* ---------- JURUS SEMBURAN ASAP JIGONG KOKOP ---------- */
function lepasAsap() { const g = G, v = g.v; v.t = 2.7; v.jt = 0; v.n = 0; v.anim = 'nyembur'; Snd.play('semprot'); Snd.play('desis'); Snd.play('monsterlepas'); g.goyang = .7; if (bolehAdegan('asap')) mulaiLaga('asap'); }
function awanAsap(a, laju) { const g = G, v = g.v, q = { x: v.x + S(a) * .5, z: v.z - C(a) * .5, ux: S(a), uz: -C(a), v: laju, t: 0, l: rand(5.5, 7.5), r: .4, r1: rand(1.15, 1.6), sd: rand(9) }; g.asap.push(q); if (g.asap.length > [22, 19, 15, 12][KUAL]) g.asap.shift(); }
function semburAsap(dt) { const g = G, v = g.v; v.anim = 'nyembur'; g.goyang = Math.max(g.goyang, .15); if ((v.jt -= dt) > 0) return; v.jt = [.14, .15, .18, .22][KUAL]; const k = v.n++; awanAsap(k % 4 === 1 ? arahKe(v, g.hero) + rand(-.2, .2) : k * 2.4 + v.bosN, rand(3.4, 6.4)); if (k % 3 === 0) Snd.play('desis'); }
function updAsap(dt) {
  const g = G, h = g.hero; let kena = null; for (const q of g.asap) { q.t += dt; const s = q.v * Math.exp(-q.t * .85) * dt; if (s > .001 && sinar(q.x, 1, q.z, q.ux, 0, q.uz, s + .55)[0] >= s + .54) { q.x += q.ux * s; q.z += q.uz * s; } else q.v = 0; q.r = Math.min(q.r1, .4 + q.t * .8); q.a = clamp(q.t * 3) * clamp((q.l - q.t) / 1.4); if (!kena && q.a > .4 && Math.hypot(q.x - h.x, q.z - h.z) < q.r * .85 && terlihat(q.x, 1.3, q.z, h.x, 1.4, h.z)) kena = q; }
  g.asap = g.asap.filter(q => q.t < q.l); jagaZombi(dt); if (g.laga) return; g.sesakA = damp(g.sesakA || 0, kena ? 1 : 0, 6, dt); if (g.phase !== 'main') return; if (kena && h.inv <= 0) { g.sesak += dt; if (g.sesak > 1.6) { g.sesak = 0; lukai('KENA ASAP JIGONG!', kena, false); } } else g.sesak = Math.max(0, g.sesak - dt * 1.2);
}
/* pandangan menghijau saat berada di dalam asap */
function layarAsap(c) { const g = G, a = g.sesakA || 0; if (a < .02 || g.phase !== 'main') return; const q = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1150); q.addColorStop(0, `rgba(120,190,40,${.12 * a})`); q.addColorStop(1, `rgba(70,130,20,${.78 * a})`); c.fillStyle = q; c.fillRect(0, 0, W, H); if (g.sesak > .15) { const u = clamp(g.sesak / 1.6); text(c, 'BAU JIGONG! KELUAR DARI ASAP!', W / 2, H / 2 + 190, 48, { col: '#d8ff7a', out: 12, w: 800 }); rr(c, W / 2 - 170, H / 2 + 222, 340, 26, 9); fs(c, '#2c3a18', 5); rr(c, W / 2 - 166, H / 2 + 226, 332 * u, 18, 6); c.fillStyle = u > .6 ? '#ff5a3a' : '#a8f04a'; c.fill(); } }

/* ============================================================
   ADEGAN MISI
   ============================================================ */
/* tali putus, jatuh, bangun, lalu berterima kasih (sambil mengeluh) */
LAGA.sandera = { d: 6, jeda: -1, sela: -99,
  siap(s) { const o = s.o; s.d = LAMA_TERIMA[s.n]; s.aktor = [o]; s.f = o; s.a0 = arahKe(o, G.hero); s.D = 2.35; o.luas0 = o.luas; },
  laju: t => t > .5 && t < 1.15 ? .75 : 1,
  tiap(s, t) {
    const o = s.o; o.hadap = s.a; if (t < .55) { o.anim = 'gantung'; o.putar = Math.PI + S(t * 26) * .13; if (Math.random() < .5) Pk.tambah({ x: o.x + rand(-.25, .25), y: rand(2.2, 3.4), z: o.z, g: 8, l: .6, s0: .06, s1: .03, sel: 'tetes' }); return; }
    if (!s.k) { s.k = 1; Snd.play('plop'); Snd.play('mental'); s.gc = .1; s.tulis = ['PLOP! LEPAS!', '#ff5a8a', t]; for (let i = 0; i < 12; i++) Pk.tambah({ x: o.x + rand(-.2, .2), y: rand(1.9, 3.6), z: o.z + rand(-.2, .2), vx: rand(-2, 2), vy: rand(0, 2), vz: rand(-2, 2), g: 7, l: rand(.7, 1.2), s0: .14, s1: .1, sel: 'bibir', vr: rand(-7, 7) }); Pk.sebar(18, o.x, 2.3, o.z, 3, () => ({ sel: 'tetes', g: 9, l: .8, s0: .07, s1: .04 }), 1); Pk.sebar(8, o.x, 1.7, o.z, 1.4, () => ({ sel: 'awan', l: rand(.4, .7), s0: .25, s1: .6, a: .85, dr: 2 }), .6); }
    const u = clamp((t - .55) / .38); o.putar = 0; if (u < 1) { o.luas = LUASJ; o.anim = 'terpental'; o.y = 1.25 * (1 - u * u); return; } o.y = 0;
    if (!s.g) { s.g = 1; Snd.play('jegluk'); s.gc = .13; o.basah = .3; s.tulis = ['GUBRAK!', '#ffd23f', t]; Pk.sebar(10, o.x, .15, o.z, 2, () => ({ sel: 'awan', l: rand(.4, .8), s0: .14, s1: .36, dr: 3, a: .7 }), .4); }
    if (t < 1.45) { o.luas = LUASJ; o.anim = 'terkapar'; } else { o.luas = o.luas0; o.anim = t < 1.85 ? 'bangun' : s.n === 1 ? t < 3.4 ? 'lega' : 'jijik' : s.n === 2 ? t < 4.2 ? 'hentak' : 'jijik' : t < 5.6 ? 'jijik' : 'lega'; } if (t > 1.9 && !s.b) bicaraLaga(s, KT_TERIMA[s.n], 'h' + o.hi, o);
    if (t > 1.6 && Math.random() < .3) Pk.tambah({ x: o.x + rand(-.35, .35), y: rand(.8, 1.7), z: o.z + rand(-.2, .2), vy: rand(.3, .7), l: rand(.6, 1.1), s0: .07, s1: .24, c: pick(HIJAU_A), a: .4, sel: 'asap', vr: rand(-1, 1) });
  },
  benda(s, t, L, papan) { if (t < .55) taliBibir(s.o, L, papan, 1 + t * .5); else if (t < 1.2) for (let i = 0; i < 4; i++) { const y = 3.8 - i * .16 + (t - .55) * .5; L.push([s.o.x, s.o.z, () => papan('bibir', s.o.x + S(t * 20 + i) * .05, y, s.o.z, .11, .09, i % 2 ? .3 : -.3)]); } },
  cam(s, t) { const o = s.o, w = smooth((t - .5) / .4), q = smooth((t - 1.5) / .6), a = s.a + lerp(.24, -.24, clamp(t / s.d)); return kamLaga(o.x, o.z, a, s.Dn * lerp(1.1, .86, q), lerp(1.55, 1.5, w), lerp(lerp(2.25, .7, w), 1.34, q), lerp(.98, .86, q), lerp(-.08, .04, clamp(t / s.d))); },
  tutup(s) { const o = s.o; o.luas = o.luas0; o.putar = 0; o.y = 0; } };
/* Rudiee membesar jadi monster */
LAGA.ubah = { d: 5.4, jeda: -1, sela: -99,
  siap(s) { const v = G.v; s.aktor = [v]; s.f = v; s.a0 = arahKe(v, G.hero); s.D = 3.7; v.hadap = s.a0; v.anim = 'hentak'; Snd.music(null); },
  tiap(s, t) {
    const g = G, v = g.v; if (t > .25 && !s.b) bicaraLaga(s, 'Cukup! Sekarang lihat wujud asliku!', 'kokop', v); if (t < 2.3) { v.anim = t < 1.5 ? 'hentak' : 'kumur'; if (t > 1.5) { s.gc = Math.max(s.gc, .03); v.skala = 1 + .06 * S(t * 30); if (!s.m) { s.m = 1; Snd.play('monster'); } } }
    else { const u = clamp((t - 2.3) / 1.1), n = Math.min(3, Math.floor(u * 3.01)); if (!s.w) { s.w = 1; s.balon = null; ubahBadan(); Snd.play('petir'); s.kilat = t; } if (n > (s.n || 0)) { s.n = n; s.gc = .14; Snd.play(n < 3 ? 'ciut' : 'ledak'); if (n === 3) { Snd.play('monsterlepas'); s.tulis = ['MONSTER RUDIEE!', '#a8f04a', t]; ledak3(v.x, 1.4, v.z, 1.5); } } v.skala = lerp(1, SK_BOS, clamp((n + backOut(clamp((u * 3 - n) / .5)) - 1) / 3 + .001, 0, 1.06)); v.anim = u < 1 ? 'kumur' : t < 4.5 ? 'nyembur' : 'hadang'; if (u >= 1) v.skala = SK_BOS * (1 + .025 * S(t * 16)); }
    if (t > 1.2 && Math.random() < .85) { const a = rand(TAU), r = rand(.5, 1.5); Pk.tambah({ x: v.x + C(a) * r, y: rand(0, 2.6), z: v.z + S(a) * r, vx: C(a) * (t < 2.3 ? -1.4 : 1.4), vz: S(a) * (t < 2.3 ? -1.4 : 1.4), vy: rand(.2, 1), l: rand(.6, 1.2), s0: .16, s1: .6, c: pick(HIJAU_A), a: .55, sel: 'asap', vr: rand(-1, 1) }); }
  },
  cam(s, t) { const v = G.v, u = smooth((t - 2.1) / 1.1), a = s.a + lerp(-.28, .28, clamp(t / s.d)); return kamLaga(v.x, v.z, a, lerp(Math.min(2.1, s.Dn), s.Dn, u), lerp(1.5, .95, u), lerp(1.4, 1.75, u), lerp(.84, 1.02, u), lerp(.07, -.05, clamp(t / s.d))); },
  papan(c, s, t) { if (s.kilat && t - s.kilat < .28) { c.fillStyle = `rgba(214,255,140,${.9 * (1 - (t - s.kilat) / .28)})`; c.fillRect(0, 0, W, H); } } };
/* asap jigong pertama kali disemburkan */
LAGA.asap = { d: 3, jeda: 50, sela: -99,
  siap(s) { const v = G.v; s.aktor = [v]; s.f = v; s.a0 = arahKe(v, G.hero); s.D = 3.6; v.hadap = s.a0; v.anim = 'kumur'; },
  tiap(s, t) { const v = G.v; v.anim = t < .5 ? 'kumur' : 'nyembur'; if (t < .5) return; if (!s.k) { s.k = 1; s.gc = .16; Snd.play('semprot'); Snd.play('desis'); s.tulis = ['HOOOEEEKKK!!', '#a8f04a', t]; } s.gc = Math.max(s.gc, .02); for (let i = 0; i < (KUAL > 1 ? 2 : 4); i++) { const a = s.a + rand(-1.5, 1.5), l = rand(1.5, 4.5); Pk.tambah({ x: v.x + S(a) * .35, y: 2.35 + rand(-.1, .1), z: v.z - C(a) * .35, vx: S(a) * l, vz: -C(a) * l, vy: rand(-1.6, .3), dr: .8, l: rand(.8, 1.6), s0: .14, s1: rand(.6, 1), c: pick(HIJAU_A), a: .6, sel: 'asap', vr: rand(-2, 2) }); } },
  cam(s, t) { const v = G.v, u = clamp(t / s.d); return kamLaga(v.x, v.z, s.a + lerp(.3, -.2, u), s.Dn, 1.05, lerp(2, 1.75, u), 1, lerp(-.08, .05, u)); },
  papan(c, s, t) { const u = smooth((t - 1.5) / 1.3); if (u > 0) { c.fillStyle = `rgba(120,180,45,${.6 * u})`; c.fillRect(0, 0, W, H); } } };

/* ============================================================
   MENGGAMBAR
   ============================================================ */
/* tali dari rantai bibir: dari atap ke kaki, lalu melilit badan */
function taliBibir(o, L, papan, k = 1) {
  const D = D3, a = o.putar - Math.PI, ks = D.kn, maju = .13; for (let i = 0; i < 5; i++) { const y = KH - .06 - i * .145; L.push([o.x, o.z, () => papan('bibir', o.x, y, o.z, .115, .1, i % 2 ? .35 : -.35)]); }
  for (const [r, w, m] of [[.06, .2, -.1], [.42, .23, .14], [.72, .27, -.12], [1.02, .31, .1]]) { const s = S(a) * r, x = o.x + ks[0] * s - D.dp[0] * maju, z = o.z + ks[2] * s - D.dp[2] * maju, y = o.y - C(a) * r, q = 1 + S(G.t * 5 + r * 9) * .05 * k; L.push([x, z, () => papan('bibir', x, y, z, w * q, .125 / q, m + a)]); }
}
function gambarMisi(L, papan) {
  const g = G, s = g.laga; for (const o of g.tawanan) if (o.st === 'gantung' && o.tampak) { if (s && Math.hypot(o.x - D3.cam.x, o.z - D3.cam.z) < 1.2) continue; L.push([o.x, o.z, () => papan('cahaya', o.x, 2.3, o.z, .95, 1.5, 0, .3 + .12 * S(g.t * 4), [1, .35, .6], 1)]); taliBibir(o, L, papan); }
  if (s) return; for (const q of g.asap) { const d = Math.hypot(q.x - D3.cam.x, q.z - D3.cam.z), n = KUAL > 1 ? 2 : 3, a = q.a * clamp((d - .5) / 1.1) * .8; if (a < .03) continue; for (let i = 0; i < n; i++) { const w = q.sd + i * TAU / n + g.t * .5, x = q.x + C(w) * q.r * .38, z = q.z + S(w) * q.r * .38, y = .75 + i * .55 + S(g.t * 1.4 + i + q.sd) * .1, u = q.r * (1.02 - i * .1); L.push([x, z, () => papan('asap', x, y, z, u, u * .9, w * .4, a, HIJAU_A[i % 3])]); } }
}
/* tanda di lantai: lingkaran bercahaya di bawah senjata rahasia dan tawanan, genangan hijau di bawah asap */
function lantaiMisi(k) {
  const g = G, bulat = (x, z, r, n, col, a, add = 0) => k.kertas(x, .028, z, r, 0, 0, 0, 0, -r, k.uvSel(n), col[0], col[1], col[2], a, add); if (g.laga) return; for (const q of g.asap) bulat(q.x, q.z, q.r, 'cahaya', [.4, .8, .1], .7 * q.a); for (const o of g.tawanan) if (o.st === 'gantung') { bulat(o.x, o.z, 1.5 + .1 * S(g.t * 4), 'cincin', [1, .35, .6], .9); }
  for (const b of g.rahasia) { const u = g.t * .8 % 1, c = warnaRGB(SENJATA_R[b.jenis].col); bulat(b.x, b.z, .9, 'cahaya', c, .8); bulat(b.x, b.z, .4 + u * 1.1, 'cincin', [1, .85, .3], 1 - u); }
}

/* ---------- penanda di layar ---------- */
function penandaMisi(c) {
  const g = G, h = g.hero, T = []; for (const o of g.tawanan) if (o.st === 'gantung') T.push({ o, x: o.x, y: 1.15, z: o.z, col: '#ff5a8a' }); for (const o of aktifZ()) { const p = D3.layar(o.x, 1.3, o.z); if (!(p[2] > .1 && p[0] > 0 && p[0] < W)) T.push({ o, zb: 1, x: o.x, y: 1.3, z: o.z, col: '#7fc832' }); } for (const b of g.rahasia) T.push({ n: b.jenis, x: b.x, y: b.y + .95, z: b.z, col: SENJATA_R[b.jenis].col }); for (const q of T) q.d = Math.hypot(q.x - h.x, q.z - h.z); T.sort((a, b) => a.d - b.d); let lt = 0, lr = 0; const K = [];
  for (const q of T) {
    const p = D3.layar(q.x, q.y, q.z), dpn = p[2] > .1 && p[0] > 310 && p[0] < W - 90; if (!q.zb && q.d < (q.o ? 2.4 : 1.6) || q.o && dpn && q.d < 11 && lihatHero(q.o, 1.7)) continue; /* yang sudah jelas terlihat tidak perlu penanda */ let X, Y, s = clamp(1.12 - q.d / 55, .62, 1), a = 0; if (dpn) { X = p[0]; Y = clamp(q.o ? p[1] + 40 : p[1] - 30, 330, H - 330); } else { if (q.o ? lt++ : lr++) continue; a = bedaSudut(Math.atan2(q.x - h.x, -(q.z - h.z)), h.yaw) > 0 ? 1 : -1; X = W / 2 + a * Math.min(690, W / 2 - 150); Y = q.o ? 560 : 685; s = .8; }
    for (let i = 0; i < 4 && K.some(k => Math.abs(k[0] - X) < 112 && Math.abs(k[1] - Y) < 118); i++) Y += 118; K.push([X, Y]); c.save(); c.translate(X, Y); c.scale(s, s); c.globalAlpha = q.d > 26 ? .72 : .95; if (a) poly(c, [[a * 74, 0], [a * 46, -24], [a * 46, 24]], q.col, 6); else if (!q.o) poly(c, [[-15, 34], [15, 34], [0, 58]], q.col, 5); ell(c, 0, 0, 42, 42, q.o ? '#fff0f4' : '#fff6dc', 6); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.lineWidth = 7; c.strokeStyle = q.col; c.stroke();
    if (q.zb) ikonZombi(c, 0, 0, .95); else if (q.o) { ikonTawanan(c, 0, 0, .8, S(g.t * 6)); } else ikonRahasia(c, q.n, 0, 0, .48); text(c, (q.zb ? 'ZOMBIE' : q.o ? q.o.nama.toUpperCase() : SENJATA_R[q.n].pendek) + ' ' + Math.round(q.d) + ' m', 0, q.o ? 64 : -60, 27, { col: '#fff', out: 8, w: 800 }); c.restore();
  }
  const o = g.tawanan.find(o => o.st === 'gantung' && (o.u > .02 || o.tali < .99)); if (o && jarakHero(o) < 24) { const u = Math.max(o.u, 1 - o.tali), y = H / 2 + 150; text(c, 'MELEPAS TALI BIBIR ' + o.nama.toUpperCase(), W / 2, y, 38, { col: '#ffd0dc', out: 10, w: 800 }); rr(c, W / 2 - 190, y + 28, 380, 30, 10); fs(c, '#3b2f3a', 5); rr(c, W / 2 - 186, y + 32, 372 * clamp(u), 22, 7); c.fillStyle = '#ff5a8a'; c.fill(); } else { const d = g.tawanan.find(o => o.st === 'gantung' && jarakHero(o) < 9 && lihatHero(o, 1.7)); if (d) text(c, 'DEKATI ATAU TEMBAK TALINYA!', W / 2, H / 2 + 170, 36, { col: '#ffd0dc', out: 10, w: 800 }); }
}
/* orang kecil tergantung terbalik */
function ikonTawanan(c, x, y, s, a = 0) { c.save(); c.translate(x, y - 34 * s); c.rotate(a * .14); c.scale(s, s); line(c, 0, -6, 0, 12, 9, INK); line(c, 0, -6, 0, 12, 4.5, '#ff5a8a'); rr(c, -9, 10, 18, 34, 7); fs(c, '#4d9be0', 4.5); ell(c, 0, 55, 12, 12, '#f0b98a', 4.5); for (const q of [19, 32]) line(c, -11, q, 11, q, 5.5, '#ff3f73'); c.restore(); }
/* papan misi di bawah radar */
function hudMisi(c, x, y) {
  const g = G; if (g.bos) { const s = g.bolehBos, n = Math.min(ZOM_MIN, g.sadarZ || 0); rr(c, x - 124, y, 248, 82, 14); fs(c, s ? '#3b9a5f' : 'rgba(38,52,22,.88)', 5); text(c, s ? 'HAJAR MONSTER!' : `ZOMBIE SADAR ${n}/${ZOM_MIN}`, x, y + 20, 24, { col: '#fff', out: 5, w: 800 }); for (let i = 0; i < ZOM_MIN; i++) { const X = x - 81 + i * 54; if (i < n) { ell(c, X, y + 54, 19, 19, '#8fe08a', 4); for (const [w, k] of [[9, INK], [5, '#fff']]) { line(c, X - 9, y + 54, X - 2, y + 62, w, k); line(c, X - 2, y + 62, X + 10, y + 46, w, k); } } else ikonZombi(c, X, y + 54, .62); } return; } const n = 3 - sisaT(); rr(c, x - 124, y, 248, 82, 14); fs(c, n === 3 ? '#3b9a5f' : 'rgba(59,30,46,.86)', 5); text(c, n === 3 ? 'HAJAR RUDIEE!' : 'BEBASKAN JAGOAN', x, y + 20, 24, { col: '#fff', out: 5, w: 800 }); for (let i = 0; i < 3; i++) { const X = x - 62 + i * 62, on = i < n; ell(c, X, y + 54, 20, 20, on ? '#8fe08a' : '#ffd9e2', 4); if (on) { for (const [w, k] of [[9, INK], [5, '#fff']]) { line(c, X - 9, y + 54, X - 2, y + 62, w, k); line(c, X - 2, y + 62, X + 10, y + 46, w, k); } } else ikonTawanan(c, X, y + 53, .42); }
}
/* titik di radar; yang jauh ditempel di tepi supaya arahnya selalu terbaca */
function radarMisi(c) {
  const g = G, h = g.hero, letak = o => { const dx = o.x - h.x, dz = o.z - h.z, d = Math.hypot(dx, dz), k = d > 9.6 ? 9.6 / d : 1; c.translate(h.x + dx * k, h.z + dz * k); c.rotate(h.yaw); };
  for (const q of g.asap) ell(c, q.x, q.z, q.r, q.r, `rgba(130,200,40,${.55 * (q.a || 0)})`); for (const o of aktifZ()) { c.save(); letak(o); ell(c, 0, 0, 1.25, 1.25, '#a8f04a', .22); ikonZombi(c, 0, 0, .034); c.restore(); } for (const b of g.rahasia) { c.save(); letak(b); const s = 1 + .1 * S(g.t * 7); ell(c, 0, 0, 1.35 * s, 1.35 * s, '#ffd23f', .22); ikonRahasia(c, b.jenis, 0, 0, .0175 * s); c.restore(); } for (const o of g.tawanan) if (o.st === 'gantung') { c.save(); letak(o); const s = 1 + .12 * S(g.t * 6 + o.sd); ell(c, 0, 0, 1.35 * s, 1.35 * s, '#ff5a8a', .22); ikonTawanan(c, 0, 0, .026 * s); c.restore(); }
}

/* ============================================================
   ZOMBIE KOKOP-NYONG MAN: warga yang kena asap jigong. Mereka terhuyung mengejar jagoan untuk mengokop kepalanya.
   Tembak sampai sadar. Minimal ZOM_MIN zombie harus dihentikan sebelum monster bisa tumbang; tidak ada yang terluka.
   ============================================================ */
const ZOM_MIN = 4, ZOM_MAKS = 5;
const KT_ZOM = ['Kokooop... sini kepalamu...', 'Manjaaah... mau manjaaah...', 'Jangan lari... cuma mau kokop sebentar...', 'Kepalamu... wangi sampo...'], KT_SADAR = ['Hah? Kok mulut saya bau jigong?', 'Astaga, tadi saya ngapain?', 'Lho, saya masih jam kerja, kan?'], KT_SADAR_W = ['Ih, siapa yang bikin bibir saya monyong?', 'Aduh, malu sama atasan!'];
/* jalan kaku terhuyung, dua tangan menggapai ke depan, bibir monyong */
ANIM.zombi = (r, t) => { const a = S(t * 5.2); return { hx: a * 5, hy: 5 + Math.abs(a) * 4, lean: .16 + a * .07, head: -.14 + S(t * 2.6) * .22, aLs: 1.42 + S(t * 4.1) * .12, aLe: .12, aRs: 1.22 + S(t * 4.7 + 1) * .12, aRe: .2, fLx: 6 + a * 21, fRx: -6 - a * 21, pucker: 1.25 + S(t * 7) * .12, brow: -.4, eye: 1.25, turn: .85, f: 14, z: .7 }; };
const aktifZ = () => G.warga.filter(w => w.zom), jumlahZ = () => (G.sadarZ || 0) + aktifZ().length;
function rupaZombi(w, zom) { const d = w.rig.d; if (zom) { w.rigA = w.rig; w.lookA = w.look; w.look = { ...w.look, skin: '#9fcf62', lip: '#e2436d', minPucker: 1.05 }; w.rig = new Rig(w.look); w.rig.play('zombi'); w.rig.snap(); } else if (w.rigA) { w.look = w.lookA; w.rig = w.rigA; w.rigA = null; } w.rig.d = d; w.umur = 99; }
function jadiZombi(w, langsung) {
  const g = G; if (w.zom || g.phase !== 'main') return; w.zom = 1; w.st = 'zombi'; w.omel = null; w.diincar = 0; w.jalur = null; w.asapT = 0; w.basah = 0; w.utama = true; w.luas = w.luas0 || w.luas; w.hpM = w.hpZ = (5 + sulit() * 2) * (1 - g.mudah * .08); w.t = 1.3; w.jeda = 0; w.kaku = 0; w.ulang = 0;
  const kabar = () => { if (!w.rigA) rupaZombi(w, 1); const n = g.zomN = (g.zomN || 0) + 1; if (n === 1) { umumkan('TEMBAK ZOMBIE SAMPAI SADAR!', '#a8f04a', 88, true); g.omongZ = 7; Ucap.kata('Hahaha! Kerja lembur kalian sekarang jadi zombie jigong!', { siapa: 'kokop' }); } };
  if (!langsung && !g.zomN && bolehAdegan('zombi')) { mulaiLaga('zombi', { o: w, habis: kabar }); return; }
  rupaZombi(w, 1); Snd.play('monster'); Pk.sebar(12, w.x, 1.2, w.z, 1.5, () => ({ sel: 'asap', l: rand(.6, 1.1), s0: .2, s1: .7, c: pick(HIJAU_A), a: .6, dr: 1.5, vr: rand(-1, 1) }), .6); kata3('JADI ZOMBIE!', w.x, 2.15, w.z, 66, '#a8f04a'); kabar();
}
function lukaiZombi(w, d, p) {
  const g = G; if (!w.zom || g.phase !== 'main') return; w.hpZ -= d; w.merah = 1; w.putihan = 1; w.kaku = .28; w.ancang = 0; g.tanda = 1; g.combo++; g.best = Math.max(g.best, g.combo); g.comboT = 3; tambahS(30); Snd.play('kena'); const h = g.hero, l = jarakHero(w) || 1; geserBadan(w, (w.x - h.x) / l * .16, (w.z - h.z) / l * .16, .25); if (p) Pk.sebar(5, p[0], p[1], p[2], 2.2, () => ({ sel: 'asap', l: rand(.3, .6), s0: .06, s1: .22, c: pick(HIJAU_A), a: .7, dr: 2 }), .5); if (w.hpZ <= 0) sadarkan(w);
}
function areaZombi(x, z, r, d) { for (const w of G.warga) if (w.zom && Math.hypot(w.x - x, w.z - z) < r) lukaiZombi(w, d, [w.x, 1.2, w.z]); }
function sadarkan(w, diam) {
  const g = G; if (!w.zom) return; w.zom = 0; w.utama = false; rupaZombi(w, 0); w.imunZ = g.t + 30; w.jalur = null; w.putihan = 0; w.st = 'sadar'; w.t = 3.4; if (diam) return; const mb = !!w.look.wanita, L = mb ? KT_SADAR_W : KT_SADAR, n = g.sadarZ = (g.sadarZ || 0) + 1; w.omel = L[n % L.length]; w.omelT = 0;
  tambahS(300); getar(50); Snd.play('plop'); Snd.play('mental'); kata3('SADAR! +300', w.x, .95, w.z, 78, '#8fe08a', { l: 1.3 }); Pk.sebar(16, w.x, 1.3, w.z, 2.6, () => ({ sel: 'bintang', g: 3, l: rand(.6, 1.1), s0: .11, s1: .03, vr: rand(-6, 6) }), 1.4); Pk.sebar(8, w.x, 1.4, w.z, 1.6, () => ({ sel: 'asap', l: rand(.5, 1), s0: .2, s1: .6, c: pick(HIJAU_A), a: .55, dr: 1.4 }), 1); if (g.hero.hp < ATUR.nyawa) { g.hero.hp++; Fx.word('NYAWA +1', W / 2, 760, 60, '#ff8fb0', { l: 1.1 }); }
  if (!g.bolehBos && n >= ZOM_MIN && !aktifZ().length) { g.bolehBos = 1; umumkan('SEMUA ZOMBIE SADAR! HAJAR MONSTER!', '#ffd23f', 88, true); Ucap.kata('Semua zombie sudah sadar! Sekarang habisi monsternya!', { siapa: 'narator', utama: true }); } else Ucap.kata(w.omel, { siapa: mb ? 'mbak' : 'warga' });
}
/* gumpalan asap yang sengaja melayang ke seorang warga, supaya jumlah zombie selalu cukup */
function kirimAsap() { const g = G, h = g.hero, L = g.warga.filter(w => w.tampak && !w.zom && !((w.imunZ || 0) > g.t) && w.st !== 'dikokop' && w.st !== 'jatuh').map(w => [w, jarakHero(w)]).filter(q => q[1] > 4.5).sort((a, b) => a[1] - b[1]); const q = L[Math.min(L.length - 1, Math.floor(rand(2.99)))]; if (!q) return; const w = q[0], a = rand(TAU); g.asap.push({ x: w.x + S(a) * .4, z: w.z - C(a) * .4, ux: 0, uz: 0, v: 0, t: 0, l: 4.5, r: .4, r1: 1.2, sd: rand(9) }); Snd.play('desis', clamp(.8 - q[1] / 25, .1, .7)); }
/* asap menyentuh warga + menjaga jumlah zombie; dipanggil tiap langkah saat Rudiee sudah jadi monster */
function jagaZombi(dt) {
  const g = G; if (!g.bos || g.phase !== 'main') return; const J = jumlahZ(), boleh = J < ZOM_MAKS + (g.bolehBos ? 3 : 0) && aktifZ().length < 4; if (boleh) for (const w of g.warga) { if (w.zom || !w.tampak || (w.imunZ || 0) > g.t || w.st === 'jatuh') continue; if (g.asap.some(q => q.a > .4 && Math.hypot(q.x - w.x, q.z - w.z) < q.r)) { w.asapT = (w.asapT || 0) + dt; if (w.asapT > .3) { jadiZombi(w); break; } } else w.asapT = 0; } if (g.laga) return;
  g.bosT = (g.bosT || 0) + dt; if (!g.bolehBos && J < ZOM_MIN && g.bosT > 4.5 && (g.kirimT = (g.kirimT ?? 0) - dt) < 0) { g.kirimT = 1.7; kirimAsap(); }
  if ((g.omongZ = (g.omongZ ?? 3) - dt) < 0) { const o = aktifZ().filter(w => jarakHero(w) < 13).sort((a, b) => jarakHero(a) - jarakHero(b))[0]; g.omongZ = o ? rand(4, 6.5) : 1; if (o) { const s = o.look.wanita ? pick([KT_ZOM[0], KT_ZOM[2]]) : pick(KT_ZOM); Ucap.kata(s, { siapa: o.look.wanita ? 'mbak' : 'warga' }); } }
}
function updZombi(w, dt) {
  const g = G, h = g.hero, d = jarakHero(w); w.t -= dt; w.kaku = Math.max(0, w.kaku - dt); w.jeda = Math.max(0, w.jeda - dt); w.sp = 0; if (w.merah < .1) w.putihan = 0; if (Math.random() < dt * [5, 4, 2.5, 1.5][KUAL]) Pk.tambah({ x: w.x + rand(-.3, .3), y: rand(.6, 1.9), z: w.z + rand(-.2, .2), vy: rand(.2, .6), l: rand(.6, 1), s0: .08, s1: .3, c: pick(HIJAU_A), a: .4, sel: 'asap', vr: rand(-1, 1) });
  if (w.t > 0) w.anim = 'pusing'; else if (g.phase !== 'main') w.anim = 'zombi'; else if (w.kaku > 0) w.anim = 'kena'; else if (w.jeda > 0 && d < 2.6) { /* habis mengokop: mundur sempoyongan sambil mengejek */ w.anim = w.jeda > 2.6 ? 'ejek' : 'zombi'; w.hadap += bedaSudut(arahKe(w, h), w.hadap) * dt * 6; if (d < 2.1) geserBadan(w, (w.x - h.x) / (d || 1) * dt * 1.5, (w.z - h.z) / (d || 1) * dt * 1.5, .22); } else {
    w.anim = 'zombi'; const v = (1.55 + sulit() * .45) * (1 - g.mudah * .07); if (d >= 1.3) w.ancang = Math.max(0, (w.ancang || 0) - dt * 2); if (d < 1.15) { w.ancang = (w.ancang || 0) + dt; w.anim = w.ancang > .25 ? 'kumur' : 'zombi'; w.hadap += bedaSudut(arahKe(w, h), w.hadap) * dt * 9; if (w.jeda <= 0 && w.ancang > .95 && lihatHero(w)) { w.ancang = 0; w.jeda = 3.8; if (h.roll > 0) { Fx.word('LOLOS!', W / 2, 560, 80, '#8fe08a'); tambahS(80); } else if (h.inv <= 0) { Snd.play('kokop'); lukai('DIKOKOP ZOMBIE!', w, false); for (const o of aktifZ()) o.jeda = Math.max(o.jeda, rand(3, 4.6)); /* yang lain antre dulu */ if (g.laga) return; } } }
    else { w.ulang -= dt; if (d < 3 && lihatHero(w, .8)) { w.jalur = null; geserBadan(w, (h.x - w.x) / d * v * dt, (h.z - w.z) / d * v * dt, .22); w.hadap += bedaSudut(arahKe(w, h), w.hadap) * dt * 9; } else { if (w.ulang <= 0 || !w.jalur) { w.ulang = rand(.6, .9); tuju(w, h.x, h.z); } susuri(w, v, dt); } w.sp = v; }
    for (const o of g.warga) if (o !== w && o.zom) { const x = w.x - o.x, z = w.z - o.z, l = Math.hypot(x, z); if (l < .8 && l > .01) geserBadan(w, x / l * dt * .8, z / l * dt * .8, .22); }
  } w.langkah(dt);
}
/* warga pertama yang berubah */
LAGA.zombi = { d: 4.3, jeda: 0, sela: -99,
  siap(s) { const o = s.o; s.aktor = [o]; s.f = o; s.a0 = arahKe(o, G.hero); s.D = 2.5; o.hadap = s.a0; o.anim = 'jijik'; Snd.play('desis'); },
  tiap(s, t) {
    const o = s.o; if (!s.b) { s.b = 1; Ucap.diam(); Ucap.kata('Warga kena asap jigong, jadi zombie Kokop-nyong Man!', { siapa: 'narator', sela: true, utama: true }); } o.hadap = s.a; if (t < 1.5) o.anim = t < .8 ? 'jijik' : 'pusing'; else { if (!s.k) { s.k = 1; rupaZombi(o, 1); s.gc = .12; s.kilat = t; Snd.play('monster'); Snd.play('ciut'); s.tulis = ['JADI ZOMBIE!', '#a8f04a', t]; Pk.sebar(16, o.x, 1.3, o.z, 2, () => ({ sel: 'asap', l: rand(.6, 1.2), s0: .2, s1: .8, c: pick(HIJAU_A), a: .6, dr: 1.4, vr: rand(-1, 1) }), .8); } o.anim = 'zombi'; o.hadap = s.a + .55; }
    if (Math.random() < .8) { const a = rand(TAU), r = rand(.3, .9); Pk.tambah({ x: o.x + C(a) * r, y: rand(.2, 1.9), z: o.z + S(a) * r, vx: -C(a) * .5, vz: -S(a) * .5, vy: rand(.1, .6), l: rand(.6, 1.1), s0: .14, s1: .5, c: pick(HIJAU_A), a: .5, sel: 'asap', vr: rand(-1, 1) }); }
  },
  cam(s, t) { const o = s.o, u = smooth((t - 1.4) / .7); return kamLaga(o.x, o.z, s.a + lerp(.3, -.22, clamp(t / s.d)), s.Dn * lerp(1, .84, u), 1.45, lerp(1.15, 1.32, u), .88, lerp(.06, -.05, u)); },
  papan(c, s, t) { if (s.kilat && t - s.kilat < .25) { c.fillStyle = `rgba(190,255,120,${.8 * (1 - (t - s.kilat) / .25)})`; c.fillRect(0, 0, W, H); } } };
/* nama dan sisa tenaga di atas kepala zombie yang terlihat */
function labelZombi(c) { const g = G; if (g.phase !== 'main') return; for (const w of aktifZ()) { const d = jarakHero(w); if (d > 16 || w.t > 0 || !lihatHero(w)) continue; const p = D3.layar(w.x, w.tinggi + .14, w.z); if (p[2] < .3) continue; const y = Math.max(250, p[1] - 12), s = clamp(140 / p[2] + 16, 24, 38), u = clamp(w.hpZ / w.hpM); text(c, 'ZOMBIE', p[0], y - 24, s, { col: '#b8f45a', out: 9, w: 800 }); rr(c, p[0] - 60, y - 6, 120, 15, 6); fs(c, '#2c3a18', 4); if (u > .03) { rr(c, p[0] - 57, y - 3, 114 * u, 9, 4); c.fillStyle = '#a8f04a'; c.fill(); } } }
/* kepala hijau berbibir monyong */
function ikonZombi(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 0, 26, 28, '#9fcf62', 5); c.beginPath(); c.arc(0, -4, 26, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, -20, -25, -8); c.closePath(); fs(c, '#2a2422', 4); for (const k of [-10, 10]) { ell(c, k, -3, 6.5, 6.5, '#fff', 3); ell(c, k + 1, -2, 2.4, 2.4, INK); } ell(c, 0, 14, 11, 8, '#e2436d', 4); ell(c, 0, 14, 4, 2.6, '#5a0d22'); c.restore(); }