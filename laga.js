'use strict';
/* ============================================================
   LAGA: adegan sinematik singkat di tengah tembak-tembakan, dan SENJATA RAHASIA
   yang tergeletak di kantor (rudal, Surat Peringatan, kopi panas basi).
   Selama adegan (2 sampai 4 detik) dunia berhenti dan jagoan kebal; ketuk untuk melewati.
   ============================================================ */
const adeganNyala = () => Save.d.sinema !== false;
const KT_KESELEO = 'Aduh, bibir gua jadi keseleo!', KT_LEPAS = 'Sial! Lagi enak kokop, malah lepas!', KT_KENA = ['Aduh, ilernya Rudiee mengandung asam lambung komodo!', 'Jijik banget! Kokopan Rudiee bau gorengan basi Babeh!'];

/* dua tangan memegangi bibir yang miring */
ANIM.keseleo = (r, t) => ({ hx: S(t * 9) * 5, hy: 12 + Math.abs(S(t * 9)) * 6, lean: -.1 + S(t * 9) * .07, head: S(t * 7) * .12, aLs: 1.05, aLe: 2.05 + S(t * 18) * .1, aRs: -1.05, aRe: -2.05 - S(t * 18) * .1, fLx: 28, fRx: -28, pucker: 1.45, brow: 1, eye: 1.3, turn: .22, f: 22, z: .65 });

/* ============================================================
   GAMBAR SENJATA RAHASIA (dipakai untuk ikon, benda di kantor, dan peluru), kotak 120 x 120
   ============================================================ */
const GBR_R = {
  rudal(c) { c.save(); c.rotate(-.02); poly(c, [[-34, -14], [-56, -34], [-50, 0], [-56, 34], [-34, 14]], '#ff9a2f', 5); poly(c, [[-26, -14], [-44, -36], [-8, -16]], '#2f86b8', 5); poly(c, [[-26, 14], [-44, 36], [-8, 16]], '#2f86b8', 5); rr(c, -36, -17, 66, 34, 8); fs(c, '#f4f1ea', 6); c.beginPath(); c.moveTo(28, -17); c.quadraticCurveTo(54, -12, 58, 0); c.quadraticCurveTo(54, 12, 28, 17); c.closePath(); fs(c, '#e5342a', 6); c.fillStyle = '#e5342a'; c.fillRect(-22, -14, 9, 28); ell(c, 6, 0, 10, 10, '#8fe0f7', 4); c.restore(); },
  spk(c) { for (const [r, x, k] of [[-.2, -7, '#d8d2c2'], [.12, 6, '#eae5d6']]) { c.save(); c.translate(x, 2); c.rotate(r); rr(c, -35, -48, 70, 96, 3); fs(c, k, 5); c.restore(); } rr(c, -36, -50, 72, 98, 3); fs(c, '#fffdf4', 6); c.fillStyle = '#d2121e'; c.fillRect(-33, -47, 66, 32); text(c, 'SP', 0, -29, 35, { col: '#fff', w: 800 }); for (const y of [-8, 3, 14]) line(c, -24, y, 24, y, 4, '#b5b0a2'); c.save(); c.translate(10, 30); c.rotate(-.25); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.lineWidth = 5; c.strokeStyle = '#d2121e'; c.stroke(); line(c, -8, 0, 8, 0, 4, '#d2121e'); c.restore(); },
  kopi(c) { c.beginPath(); c.arc(32, 10, 17, -1.4, 1.5); c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#8fbf5a'; c.stroke(); rr(c, -34, -20, 66, 66, 12); fs(c, '#a9d36c', 6); ell(c, -1, -19, 32, 10, '#4a2a14', 5); ell(c, -6, -21, 9, 3.5, '#c7d98a'); ell(c, 12, -18, 5, 2.5, '#dfe8b8'); text(c, 'BASI', -1, 17, 23, { w: 800, col: '#fff', out: 6 }); for (const x of [-18, 0, 18]) { c.beginPath(); c.moveTo(x, -32); c.bezierCurveTo(x + 9, -40, x - 9, -46, x + 2, -57); for (const [w, k] of [[8, INK], [4.5, '#b9e07a']]) { c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = k; c.stroke(); } } }
};
/* muat = isi sekali ambil, dmg = kekuatan, lama = berapa detik dia lumpuh, kunci = lebar bantuan bidik (radian) */
const SENJATA_R = {
  rudal: { nama: 'RUDAL KANTOR', pendek: 'RUDAL', sel: 'rrudal', muat: 1, dmg: 16, lama: 2.8, kunci: .5, col: '#ff7a2f', narasi: 'Senjata rahasia ditemukan! Rudal kantor!', w: { rad: 60 }, pl: { sel: 'rrudal', v: 17, s: .26, c: [1, .6, .25] } },
  spk: { nama: 'SURAT PERINGATAN', pendek: 'SURAT SP', sel: 'spk', muat: 3, dmg: 6, lama: 5, kunci: .28, col: '#4d9be0', narasi: 'Senjata rahasia ditemukan! Surat Peringatan!', w: { rad: 44 }, pl: { sel: 'spk', v: 15, s: .2, c: [1, 1, .9], putar: 9 } },
  kopi: { nama: 'KOPI PANAS BASI', pendek: 'KOPI BASI', sel: 'kopibasi', muat: 2, dmg: 9, lama: 3.8, kunci: .3, col: '#8fbf3a', narasi: 'Senjata rahasia ditemukan! Kopi panas, tapi basi!', w: { rad: 50 }, pl: { sel: 'kopibasi', v: 16, s: .18, c: [.7, .85, .35], putar: 11, basah: 2 } }
};
const URUT_R = Object.keys(SENJATA_R);
/* model yang tampak di tangan jagoan */
function bangunRahasia(hi) {
  if (!D3.hidup || D3.jar['rahasia_rudal' + hi]) return; const T = HEROES[hi].tampil, sl = T.short ? T.skin : T.top, P = 'putih', e = .0035;
  for (const n of URUT_R) {
    const J = new Jaring(), K = (a, b, c, d, f, g, col, o = {}) => J.kotak(P, a, b, c, d, f, g, col, { tanpa: '-', tepi: e, ...o }), Z = (x, y, z0, z1, r, col, o = {}) => J.pipa(P, [x, y, z0], [x, y, z1], r, col, { n: 14, tepi: e, ...o });
    const tangan = (x, y, z, ax, ay, az, s = 1) => { J.bola(P, x, y, z, .046, T.skin, { tepi: e, n: 14, m: 9, k: [.92, 1, 1.05] }); for (let j = 0; j < 4; j++) J.bola(P, x - s * .03, y + .034 - j * .021, z - .026, .0155, shade(T.skin, .06), { tepi: e, k: [1.5, .8, 1.1], n: 8, m: 6 }); const d = [ax - x, ay - y, az - z], l = Math.hypot(...d), u = q => [x + d[0] / l * q, y + d[1] / l * q, z + d[2] / l * q]; J.pipa(P, u(.02), u(.1), .033, T.skin, { n: 12, tepi: e }); J.pipa(P, u(.08), u(l), T.short ? .036 : .047, sl, { n: 12, tepi: e, r1: T.short ? .046 : .068 }); };
    if (n === 'rudal') { const y = .055, r = .05; Z(.02, y, -.5, 0, r, '#55606e'); Z(.02, y, -.52, -.46, r + .01, '#ffd23f'); Z(.02, y, -.05, .005, r + .008, '#ffd23f'); Z(.02, y, -.3, -.22, r + .004, '#e5342a', { tepi: 0 }); Z(.02, y, -.6, -.5, .038, '#f4f1ea'); J.pipa(P, [.02, y, -.6], [.02, y, -.7], .038, '#e5342a', { n: 14, tepi: e, r1: .006 }); K(-.01, -.06, -.1, .05, .02, -.06, '#27313f'); K(-.055, .08, -.26, -.03, .13, -.2, '#27313f'); tangan(.02, -.03, -.07, .15, -.26, .45); tangan(-.02, .01, -.33, -.34, -.32, .2, -1); }
    else if (n === 'spk') { for (let i = 0; i < 4; i++) J.di((i - 1.5) * .012, .05 + i * .012, -.12, (i - 1.5) * .09, () => { K(-.105, 0, -.15, .105, .006, .15, i === 3 ? '#fffdf4' : '#e6e0d0'); if (i === 3) { K(-.1, .0062, -.145, .1, .009, -.07, '#d2121e', { tepi: 0 }); for (const z of [-.04, -.01, .02, .05]) K(-.075, .0062, z, .075, .0085, z + .009, '#b5b0a2', { tepi: 0 }); K(.02, .0062, .085, .07, .0088, .12, '#d2121e', { tepi: 0 }); } }, .5); tangan(.05, 0, -.02, .16, -.26, .5); tangan(-.1, -.01, -.06, -.36, -.3, .3, -1); }
    else { J.tabung(P, 0, .0, -.1, .066, .17, .075, '#a9d36c', { n: 20, tepi: e }); J.tabung(P, 0, .155, -.1, .066, .172, .066, '#4a2a14', { n: 20 }); J.tabung(P, 0, .06, -.1, .0755, .1, .0765, '#fff6dc', { n: 20 }); for (const [a, b] of [[[.07, .13, -.1], [.125, .12, -.1]], [[.125, .12, -.1], [.125, .05, -.1]], [[.125, .05, -.1], [.07, .04, -.1]]]) J.pipa(P, a, b, .012, '#8fbf5a', { n: 8, tepi: e }); tangan(.12, .06, -.07, .22, -.26, .45); }
    D3.simpan('rahasia_' + n + hi, J);
  }
}

/* ---------- letak, pengambilan, pilihan ---------- */
function siapkanRahasia() { const g = G; g.rahasia = []; g.tas = { rudal: 0, spk: 0, kopi: 0 }; g.pilih = null; g.kenal = {}; g.rhT = 18; bangunRahasia(g.hi); URUT_R.forEach((n, i) => taruhRahasia(n, !i)); /* yang pertama selalu dekat titik mulai */ }
function taruhRahasia(n, dkt) { const g = G, h = g.hero, ada = p => [...g.barang, ...g.rahasia].some(b => Math.hypot(b.x - p[0], b.z - p[2]) < .8), L = KTR.barang.filter(p => !ada(p)).map(p => [p, Math.hypot(p[0] - h.x, p[2] - h.z), Math.min(99, ...g.rahasia.map(b => Math.hypot(b.x - p[0], b.z - p[2])))]), M = L.filter(q => dkt ? q[1] > 4 && q[1] < 11 : q[1] > 7 && q[1] < 26 && q[2] > 8), p = (M.length ? pick(M) : L.length ? pick(L) : [[12.6, .75, 9.4]])[0]; g.rahasia.push({ jenis: n, x: p[0], y: p[1], z: p[2], t: rand(9) }); }
function updRahasia(dt) {
  const g = G, h = g.hero; for (const b of g.rahasia) { b.t += dt; if (g.phase === 'main' && Math.hypot(b.x - h.x, b.z - h.z) < 1.35) ambilRahasia(b); } g.rahasia = g.rahasia.filter(b => !b.habis);
  if (g.phase === 'main' && g.rahasia.length < 3 && (g.rhT -= dt) < 0) { g.rhT = 16 + sulit() * 6; const L = URUT_R.filter(n => !g.rahasia.some(b => b.jenis === n) && g.tas[n] < SENJATA_R[n].muat); if (L.length) taruhRahasia(pick(L)); }
}
function ambilRahasia(b) {
  const g = G, q = SENJATA_R[b.jenis]; b.habis = 1; g.tas[b.jenis] = Math.min(q.muat * 2, g.tas[b.jenis] + q.muat); tambahS(200); Snd.play('ambil'); Snd.play('kunci'); getar(40); Pk.sebar(20, b.x, b.y + .3, b.z, 2.6, () => ({ sel: 'bintang', g: 4, l: rand(.5, 1), s0: .08, s1: .02, vr: rand(-6, 6) }), 1.6); const no = URUT_R.indexOf(b.jenis) + 1, pesan = () => { g.tunjuk = { n: b.jenis, t: g.t }; umumkan(q.nama + (Pt.touch ? ': KETUK IKONNYA!' : ': TEKAN ' + no + ', LALU KLIK!'), q.col, 80, true); };
  if (!g.kenal[b.jenis]) { g.kenal[b.jenis] = 1; if (bolehAdegan('temu')) { mulaiLaga('temu', { jenis: b.jenis, x: b.x, y: b.y, z: b.z, habis: pesan }); return; } Ucap.kata(q.narasi, { siapa: 'narator' }); } pesan();
}
function pilihRahasia(n) { const g = G; if (!g || g.phase !== 'main' || g.laga) return; if (n && !g.tas[n]) { Snd.play('kosong'); return; } g.pilih = g.pilih === n ? null : n; In.tap = false; Snd.play(g.pilih ? 'kunci' : 'klik'); getar(20); }
addEventListener('keydown', e => { if (e.repeat || !mainFps()) return; const i = ['1', '2', '3'].indexOf(e.code.replace(/^(Digit|Numpad)/, '')); if (i >= 0) pilihRahasia(URUT_R[i]); else if (e.code === 'KeyQ') { const L = [null, ...URUT_R.filter(n => G.tas[n])]; pilihRahasia(L[(L.indexOf(G.pilih) + 1) % L.length] || G.pilih); } });

/* ---------- menembakkan senjata rahasia ---------- */
function bidikRahasia(p, d, lebar) { const v = G.v; if (!v.tampak || G.phase !== 'main') return null; const X = v.duo ? v.kx : v.x, Z = v.duo ? v.kz : v.z, q = [X - p[0], v.y + (v.anim === 'sembunyi' ? .8 : 1.2 * (v.skala || 1)) - p[1], Z - p[2]], l = Math.hypot(...q) || 1, a = Math.acos(clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l, -1, 1)); if (a > lebar + .3 / l || !terlihat(p[0], p[1], p[2], X, v.y + 1.2, Z)) return null; return { d: q.map(x => x / l), l }; }
function tembakRahasia(n) {
  const g = G, h = g.hero, q = SENJATA_R[n], k = D3; k.aturCam(); h.cd = .7; h.fire = .24; g.tas[n]--; g.tunjuk = null; g.shotN++; if (!g.tas[n]) g.pilih = null; const p = [k.cam.x, k.cam.y, k.cam.z], b = bidikRahasia(p, k.dp, q.kunci), d = b ? b.d : [...k.dp], off = [k.kn[0] * .2 + d[0] * .5, -.15 + d[1] * .5, k.kn[2] * .2 + d[2] * .5]; g.goyang = Math.max(g.goyang, n === 'rudal' ? .7 : .2); getar(n === 'rudal' ? 90 : 30); Snd.play(n === 'rudal' ? 'rudal' : 'lempar'); if (n === 'rudal') Snd.play('dentum');
  if (b && bolehAdegan(n)) { g.hitN++; mulaiLaga(n, { p, arah: d, jauh: b.l }); return; }
  for (let i = 0; i < (n === 'spk' ? 5 : 1); i++) { const e = i ? d.map(x => x + rand(-.09, .09)) : d, l = Math.hypot(...e), f = e.map(x => x / l), [mk, sb] = sinar(p[0], p[1], p[2], f[0], f[1], f[2], 60); g.peluru.push({ p, d: f, off, s: 0, mk, sb, r: rand(TAU), kena: new Set(), rh: n, q: q.pl, w: q.w, utama: !i }); }
}
/* peluru rahasia mengenai sesuatu; k = null berarti dinding atau lantai */
function kenaRahasia(b, p, k) {
  const g = G, v = g.v, n = b.rh, vx = v.duo ? v.kx : v.x, vz = v.duo ? v.kz : v.z, dekat = r => v.tampak && Math.hypot(vx - p[0], vz - p[2]) < r && terlihat(p[0], Math.max(.9, p[1]), p[2], vx, v.y + 1.1, vz);
  if (n === 'rudal') { ledakRudal(p[0], p[1], p[2]); if (k && k.jenis === 'v' || dekat(3.4)) lukaiRahasia(n, [vx, v.y + 1.2, vz]); return; }
  if (n === 'spk') { if (k && k.jenis === 'v') { if (b.utama || !(v.kertasT > 4)) lukaiRahasia(n, p); } else if (k && k.jenis === 'z') lukaiZombi(k.o, 9, p); else if (k && k.jenis === 'w') { k.o.st = 'kaget'; k.o.t = 2; kata3('IKUT KENA SP!', k.o.x, 2, k.o.z, 58, '#4d9be0'); } else if (k && k.jenis === 'o') ledakBom(k.o); else if (k && k.jenis === 'g') kenaGombal(4, p); else if (k && k.jenis === 'b') kenaBibir(k.o, 2); else if (k && k.jenis === 'd') { k.o.t = 0; tambahS(40); } else if (b.sb) Pk.tempel(p[0], b.sb === 'y' && p[1] < 1 ? 0 : p[1], p[2], b.sb, .2, 'spk', [1, 1, 1], 1, 14); Pk.sebar(4, p[0], p[1], p[2], 1.6, () => ({ sel: 'spk', g: 1.4, dr: 2, l: rand(.8, 1.5), s0: .12, s1: .1, vr: rand(-5, 5) }), .8); Snd.play('tok'); return; }
  siramKopi(p[0], p[1], p[2]); areaZombi(p[0], p[2], 2.3, 9); if (k && k.jenis === 'v' || dekat(2.2)) lukaiRahasia(n, [vx, v.y + 1.2, vz]); else if (k && k.jenis === 'w') salahOrang(k.o, p); else if (k && k.jenis === 'o') ledakBom(k.o); else if (k && k.jenis === 'g') kenaGombal(9, p); else if (k && k.jenis === 'b') kenaBibir(k.o, 3); else if (k && k.jenis === 'd') { k.o.t = 0; tambahS(40); }
}
function ledakRudal(x, y, z) { const g = G; ledak3(x, Math.max(.6, y), z, 1.7); Pk.sebar(16, x, y, z, 5, () => ({ sel: 'spk', g: 1.6, dr: 2.4, l: rand(1.2, 2.4), s0: .13, s1: .11, vr: rand(-6, 6) }), 2.4); Snd.play('ledak'); Snd.play('petir'); g.goyang = clamp(1.7 - Math.hypot(x - g.hero.x, z - g.hero.z) / 14, .4, 1.4); getar(200); for (const m of [...g.bibir]) if (Math.hypot(m.x - x, m.z - z) < 4) kenaBibir(m, 9); for (const d of g.decoy) if (Math.hypot(d.x - x, d.z - z) < 4) d.t = 0; if (Math.hypot(g.gb.x - x, g.gb.z - z) < 3) kenaGombal(20); areaZombi(x, z, 4.2, 14); for (const w of g.warga) if (w.tampak && Math.hypot(w.x - x, w.z - z) < 5 && ['kerja', 'jalan', 'ngobrol', 'lega'].includes(w.st)) { w.st = 'takut'; w.t = 2.4; } for (const o of g.bom) if (o.t <= 0 && Math.hypot(o.x - x, o.z - z) < 2.6) setTimeout(() => { if (G === g) ledakBom(o); }, 240); }
function siramKopi(x, y, z) { Pk.sebar(26, x, y, z, 3.4, () => ({ sel: 'tetes', g: 9, l: rand(.5, 1.1), s0: rand(.05, .11), s1: .04, c: pick([[.5, .32, .16], [.62, .7, .25], [.36, .22, .1]]) }), 1.8); Pk.sebar(6, x, y, z, 1.3, () => ({ sel: 'asap', l: rand(.6, 1.1), s0: .14, s1: .45, c: [.62, .8, .3], a: .4, dr: 1 }), .9); Pk.tempel(x, 0, z, 'y', 1, 'noda', [.36, .24, .1], .75, 22); Snd.play('byur'); Snd.play('desis'); }
function lukaiRahasia(n, p) { const g = G, v = g.v, q = SENJATA_R[n]; if (g.phase !== 'main') return; if (v.duo) lepasKorban(true); lukaiKokop(q.dmg, p, false, 2); if (g.phase !== 'main' || g.laga) return; v.st = 'oleng'; v.t = q.lama * (g.bos ? .55 : 1); if (n === 'spk') v.kertasT = q.lama; if (n === 'kopi') v.kopiT = q.lama; tambahS(400); kata3({ rudal: 'DUAAARRR! +400', spk: 'KENA SP! +400', kopi: 'KESIRAM KOPI BASI! +400' }[n], v.x, 2.5, v.z, 82, q.col, { l: 1.4 }); }

/* ============================================================
   MESIN ADEGAN
   ============================================================ */
/* d = lama adegan, jeda = jarak minimal (detik) sebelum adegan yang sama boleh muncul lagi, sela = jarak dari adegan apa pun */
const LAGA = {
  /* ---- Kokop ditembaki terus: bibirnya keseleo ---- */
  keseleo: { d: 3.5, jeda: 20, sela: 7,
    siap(s) { const g = G, v = g.v; s.aktor = [v]; s.f = v; s.a0 = arahKe(v, g.hero); s.D = 2.05; v.y = 0; v.hadap = s.a0; v.anim = 'kena'; v.rig.play('kena'); },
    laju: t => t < .8 ? .5 : 1,
    tiap(s, t) {
      const g = G, v = g.v, q = g.pl; if (t < .75) { v.anim = 'kena'; if (t > (s.n || 0) * .11 + .04) { s.n = (s.n || 0) + 1; const e = s.a + (s.n % 2 ? .5 : -.5) + rand(-.2, .2), x = v.x + S(e) * 1.1, z = v.z - C(e) * 1.1; Pk.tambah({ x, y: 1.5, z, vx: -S(e) * 6, vz: C(e) * 6, vy: 0, l: .2, s0: q.s * 1.1, s1: q.s, sel: q.sel, vr: 9 }); Pk.sebar(5, v.x + S(s.a) * .22, 1.42, v.z - C(s.a) * .22, 2.4, () => q.basah ? { sel: 'tetes', g: 9, l: .6, s0: .05, s1: .03 } : { sel: 'bintang', g: 7, l: .5, s0: .07, s1: .02, vr: 8 }, .8); Snd.play('kena'); s.gc = .05; v.rig.at = 0; } }
      else { v.anim = 'keseleo'; if (!s.k) { s.k = 1; Snd.play('jegluk'); Snd.play('ciut'); s.gc = .12; s.tulis = ['KRETEK!', '#ffd23f', t]; } v.rig.keseleo = Math.min(1, (v.rig.keseleo || 0) + .09); if (t > 1.05 && !s.b) bicaraLaga(s, KT_KESELEO, 'kokop', v); if (Math.random() < .2) { const a = t * 7; Pk.tambah({ x: v.x + C(a) * .4, y: 1.95, z: v.z + S(a) * .4, l: .5, s0: .09, s1: .05, sel: 'bintang', vr: 5 }); } } },
    cam(s, t) { const v = G.v, u = smooth(t / .8), w = smooth((t - .75) / .5), a = s.a + lerp(-.3, .22, clamp(t / s.d)); return kamLaga(v.x, v.z, a, lerp(1, .74, w) * s.Dn * lerp(1.06, 1, u), lerp(1.5, 1.56, w), lerp(1.3, 1.5, w), .82, S(t * 1.3) * .06); } },
  /* ---- kokop digagalkan: korban lepas, Kokop kesal ---- */
  gagal: { d: 3.5, jeda: 13, sela: 6,
    siap(s) { const g = G, v = g.v, w = s.korban; s.aktor = [v, w]; const a = arahKe(v, w), h = arahKe(v, g.hero), m = bedaSudut(h, a) > 0 ? 1 : -1; s.m = m; s.f = { x: (v.x + w.x) / 2, z: (v.z + w.z) / 2 }; s.a0 = a + m * Math.PI / 2; s.D = 2.5; v.y = 0; v.hadap = a + m * .5; w.hadap = a + Math.PI - m * .6; v.anim = 'kokop'; w.anim = 'dikokop'; v.rig.play('kokop'); w.rig.play('dikokop'); },
    laju: t => t < .45 ? .5 : 1,
    tiap(s, t) { const v = G.v, w = s.korban; if (t > .4 && !s.k) { s.k = 1; Snd.play('plop'); Snd.play('mental'); s.gc = .08; s.tulis = ['PLOP!', '#4db8ee', t]; Pk.sebar(24, (v.x + w.x) / 2, 1.45, (v.z + w.z) / 2, 3, () => ({ sel: 'tetes', g: 9, l: rand(.5, 1), s0: rand(.04, .09), s1: .04 }), 1.6); } if (t > .4) { w.anim = 'lega'; v.anim = t < .95 ? 'kena' : 'hentak'; } if (t > 1 && !s.b) bicaraLaga(s, KT_LEPAS, 'kokop', v); if (t > 1 && Math.random() < .25) Pk.tambah({ x: v.x + rand(-.2, .2), y: 1.9, z: v.z, vy: rand(.4, .9), l: .6, s0: .07, s1: .2, sel: 'awan', a: .8 }); },
    cam(s, t) { const v = G.v, u = smooth((t - .75) / .6), x = lerp(s.f.x, v.x, u), z = lerp(s.f.z, v.z, u), a = s.a + s.m * lerp(-.1, .2, clamp(t / s.d)); return kamLaga(x, z, a, lerp(s.Dn, Math.min(s.Dn, 1.95), u), 1.5, lerp(1.15, 1.32, u), .88, lerp(-.05, .05, u)); } },
  /* ---- jagoan kena jurus: tampak depan, jijik ---- */
  jurus: { d: 3.7, jeda: 13, sela: 6,
    siap(s) {
      const g = G, h = g.hero, v = g.v, a = arahKe(h, s.dari); s.H = new Tokoh(HEROES[g.hi].tampil, { x: h.x, z: h.z, hadap: a, anim: 'kena' }); s.tok = [s.H]; s.aktor = [s.H]; s.f = s.H; s.a0 = a; s.D = 2.1; s.u = g.giliranU = ((g.giliranU ?? -1) + 1) % 2; s.kata = KT_KENA[s.u]; s.d = s.u ? 4 : 3.5;
      if (s.serang === 'terkam') { const v = s.pel ||= g.v; s.v0 = [v.x, v.z, v.y, v.hadap]; v.x = h.x; v.z = h.z; v.y = 0; v.anim = 'kokop'; v.rig.play('kokop'); s.aktor.push(v); }
    },
    /* Kokop berdiri di samping jagoan menurut sudut kamera yang terpilih */ tata(s) { if (!s.v0) return; const v = s.pel, H = s.H, b = s.a + Math.PI / 2, m = sinar(H.x, 1, H.z, S(b), 0, -C(b), 1.1)[0] < 1 ? -1 : 1; v.x = H.x + S(b) * .8 * m - S(s.a) * .3; v.z = H.z - C(b) * .8 * m + C(s.a) * .3; v.hadap = b + (m > 0 ? Math.PI + .5 : -.5); },
    laju: t => t < .9 ? .62 : 1,
    tiap(s, t) {
      const H = s.H, j = s.serang, mx = H.x + S(s.a) * .2, mz = H.z - C(s.a) * .2; H.anim = t < 1.05 ? 'kena' : s.u ? t < 2.3 ? 'jijik' : 'pusing' : 'jijik';
      if (t < .95 && (j === 'basah' || j === 'monster') && Math.random() < .9) Pk.sebar(5, mx, 1.45, mz, 3, () => ({ sel: 'tetes', g: 8, l: rand(.4, .8), s0: rand(.04, .09), s1: .04 }), 1); if (t > .3 && j !== 'manjah' && j !== 'asap') H.basah = 1; if (j === 'asap' && t < 1.6) Pk.tambah({ x: H.x + rand(-.8, .8), y: rand(.6, 2), z: H.z + rand(-.5, .5), vy: .3, l: rand(.7, 1.3), s0: .2, s1: .7, c: pick(HIJAU_A), a: .5, sel: 'asap', vr: rand(-1, 1) });
      if (t > .35 && !s.k) { s.k = 1; s.gc = .1; Snd.play({ basah: 'byur', monster: 'sedot', manjah: 'chup', hujan: 'chup', terkam: 'kokop', asap: 'desis' }[j] || 'chup'); s.tulis = [{ basah: 'BYUUUR!', monster: 'HAAAP!', manjah: 'MUAAACH!', hujan: 'CUP! CUP! CUP!', asap: 'UHUK! UHUK!', terkam: 'SLUUURP!' }[j] || 'MUACH!', '#ff5a78', t]; } if (t > .95 && !s.p) { s.p = 1; Snd.play('plop'); Pk.sebar(20, mx, 1.5, mz, 3, () => ({ sel: 'tetes', g: 9, l: rand(.5, 1), s0: rand(.04, .09), s1: .04 }), 1.6); if (j === 'terkam') { s.pel.anim = 'ejek'; } }
      if (t > 1.15 && !s.b) { bicaraLaga(s, s.kata, 'h' + G.hi, H); Snd.play('aduh'); } if (t > 1.05 && Math.random() < .55) { const r = s.u ? pick([[.8, .6, .2], [.68, .5, .16], [.9, .72, .3]]) : pick([[.5, .85, .2], [.62, .95, .3], [.35, .65, .15]]); Pk.tambah({ x: H.x + rand(-.35, .35), y: rand(1.2, 1.75), z: H.z + rand(-.2, .2), vx: rand(-.2, .2), vy: rand(.3, .7), l: rand(.6, 1.1), s0: .07, s1: .26, c: r, a: .45, sel: 'asap', vr: rand(-1, 1) }); }
      if (t > 1 && Math.random() < .3) Pk.tambah({ x: mx + rand(-.2, .2), y: rand(1.3, 1.6), z: mz, g: 7, l: .6, s0: .05, s1: .035, sel: 'tetes', c: s.u ? [.95, .8, .35] : [.6, .95, .3] });
    },
    benda(s, t, L, papan) {
      const H = s.H, j = s.serang, dx = S(s.a), dz = -C(s.a), kx = -dz, kz = dx, bibir = (r, sm, y, uk, rot = 0, sel = 'bibir', al = 1) => { const x = H.x + dx * r + kx * sm, z = H.z + dz * r + kz * sm; L.push([x, z, () => { papan('cahaya', x, y, z, uk * 1.7, uk * 1.7, 0, .35 * al, [1, .4, .6], 1); papan(sel, x, y, z, uk, uk, rot, al); }]); };
      if (j === 'manjah') for (let i = 0; i < 4; i++) { const u = clamp((t - i * .1) / .32), v = Math.max(0, t - 1.5 - i * .12), sm = [-.13, .15, .02, -.05][i], y = [1.5, 1.42, 1.63, 1.3][i]; if (u > 0 && v < 1.1) bibir(lerp(1.5, .16, u), sm * (1 + (1 - u) * 3), y - v * v * .9, .1 * (1 + (1 - u) * .6 + .1 * S(t * 24 + i)), S(t * 9 + i) * .2); }
      else if (j === 'monster') { const u = smooth(t / .4), k = t > .95 ? clamp((t - .95) / .25) : 0; if (k < 1) bibir(lerp(1.5, .22, u) + k * 1.1, k * .8, 1.45 + k * .5, lerp(.2, .52, u) * (1 + .08 * S(t * 30)), S(t * 20) * .1 + k * 2, 'monster', 1 - k); }
      else if (j === 'hujan') for (let i = 0; i < 5; i++) { const v = t - i * .17, y = v < .3 ? lerp(3.4, 1.76, v / .3) : 1.76 + S(clamp((v - .3) / .5) * Math.PI) * .4 - Math.max(0, v - .8) * 2.6; if (v > 0 && y > .1) bibir(.1, (i - 2) * .11 * (1 + Math.max(0, v - .3) * 1.6), y, .13, v * 5); }
      else if (j === 'basah' && t < 1.05) for (let i = 0; i < 12; i++) { const u = (i + (t * 7) % 1) / 12, r = lerp(1.5, .18, u), y = 1.42 + S(t * 26 + i) * .03; bibirAir(L, papan, H.x + dx * r + kx * .55 * (1 - u), y, H.z + dz * r + kz * .55 * (1 - u), .05 + (1 - u) * .07); }
    },
    cam(s, t) { const H = s.H, w = smooth((t - .9) / .6), a = s.a + lerp(.28, -.24, clamp(t / s.d)); return kamLaga(H.x, H.z, a, s.Dn * lerp(1, .8, w), 1.5, lerp(1.3, 1.42, w), .84, lerp(.08, -.04, w)); },
    tutup(s) { const v = s.pel; if (s.v0) { [v.x, v.z, v.y, v.hadap] = s.v0; v.anim = 'ejek'; } },
    papan(c, s, t) { if (t < 1.35) return; const k = backOut(clamp((t - 1.35) / .3)), kiri = s.sisiB > 0, x = kiri ? 330 : W - 330; c.save(); c.translate(x, 650); c.scale(k, k); c.rotate(S(t * 5) * .05); s.u ? tandaGorengan(c, t) : tandaKomodo(c, t); c.restore(); } },
  /* ---- Nazrul Gaming tumbang ---- */
  gorengan: { d: 2.6, jeda: 45, sela: 9,
    siap(s) { const g = G, m = g.gb; s.aktor = [m]; s.f = m; s.a0 = arahKe(m, g.hero); s.D = 2.7; m.hadap = s.a0; m.anim = 'kena'; },
    tiap(s, t) { const m = G.gb; m.luas0 ||= m.luas; m.luas = LUASJ; m.anim = t < .4 ? 'kena' : 'ko'; if (!s.k) { s.k = 1; s.tulis = ['GORENGANNYA!', '#ffb52e', .1]; for (let i = 0; i < 9; i++) Pk.tambah({ x: m.x, y: 1.5, z: m.z, vx: rand(-1.4, 1.4), vz: rand(-1.4, 1.4), vy: rand(2, 4), g: 7, l: rand(1.1, 1.6), s0: .13, s1: .12, sel: 'gorengan', vr: rand(-6, 6) }); } if (t > .5 && !s.b) bicaraLaga(s, 'Aduh! Gorenganku jatuh!', 'gombal', m, 1); },
    cam(s, t) { const m = G.gb, u = smooth(t / 1.2); return kamLaga(m.x, m.z, s.a + lerp(-.2, .25, clamp(t / s.d)), s.Dn, lerp(1.6, 1.8, u), lerp(1.2, .3, u), .9, .06); } },
  /* ---- menemukan senjata rahasia ---- */
  temu: { d: 2.7, jeda: 0, sela: 1,
    siap(s) { s.aktor = []; s.f = s; s.a0 = arahKe(s, G.hero); s.D = 1.3; const q = SENJATA_R[s.jenis]; s.tulis = [q.nama + '!', q.col, .15]; Ucap.kata(q.narasi, { siapa: 'narator' }); Snd.play('siap'); },
    tiap(s, t) { if (Math.random() < .5) Pk.tambah({ x: s.x + rand(-.4, .4), y: s.y + rand(.1, .7), z: s.z + rand(-.4, .4), vy: rand(.2, .6), l: .8, s0: .05, s1: .02, sel: 'bintang', vr: 4 }); },
    benda(s, t, L, papan) { const q = SENJATA_R[s.jenis], y = s.y + .42 + S(t * 3) * .04, k = backOut(clamp(t / .35)); L.push([s.x, s.z, () => { for (let i = 0; i < 8; i++) papan('garis', s.x + C(i / 8 * TAU + t) * .3 * D3.kn[0], y + S(i / 8 * TAU + t) * .3, s.z + C(i / 8 * TAU + t) * .3 * D3.kn[2], .3, .09, -(i / 8 * TAU + t) * 0 + (i / 8 * TAU + t), .8, [1, .85, .35], 1); papan('cahaya', s.x, y, s.z, .55, .55, 0, .8, warnaRGB(q.col), 1); papan(q.sel, s.x, y, s.z, .25 * k, .25 * k, S(t * 2.4) * .16); }]); },
    cam(s, t) { return kamLaga(s.x, s.z, s.a + lerp(-.55, .3, clamp(t / s.d)), s.Dn * lerp(1.15, .9, smooth(t / 1.6)), s.y + .75, s.y + .4, .8, lerp(-.06, .04, clamp(t / s.d))); } },
  /* ---- rudal: kamera ikut terbang, wajah panik, ledakan ---- */
  rudal: { d: 4.4, jeda: 0, sela: 1,
    siap(s) { const v = G.v; if (v.duo) lepasKorban(true); s.aktor = [v]; s.f = v; s.a0 = arahKe(v, G.hero); s.D = 2.6; v.hadap = s.a0; v.y = 0; v.anim = 'ejek'; s.T1 = clamp(s.jauh / 9, .55, 1.15); s.T2 = s.T1 + 1.35; },
    laju: t => 1,
    pos(s, t) { const u = t < s.T1 ? t / s.T1 * .8 : .8 + (t - s.T1) / (s.T2 - s.T1) * .2, r = lerp(.6, Math.max(.7, s.jauh - .3), clamp(u)); return [s.p[0] + s.arah[0] * r, s.p[1] + s.arah[1] * r + S(t * 9) * .02, s.p[2] + s.arah[2] * r]; },
    tiap(s, t, dt) {
      const v = G.v; if (t < s.T2) { const [x, y, z] = this.pos(s, t); for (let i = 0; i < 2; i++) Pk.tambah({ x: x - s.arah[0] * .3, y, z: z - s.arah[2] * .3, vx: rand(-.3, .3), vy: rand(-.2, .4), vz: rand(-.3, .3), l: rand(.3, .8), s0: .1, s1: .34, c: i ? [.8, .78, .78] : [1, .65, .25], a: .7, sel: i ? 'asap' : 'cahaya', add: i ? 0 : 1 }); if (t > s.T1 * .8) v.anim = 'takut'; if (t > s.T1 && !s.b) bicaraLaga(s, 'Waduh! Rudal dari mana itu?', 'kokop', v); return; }
      if (!s.k) { s.k = 1; s.balon = null; ledakRudal(v.x, 1, v.z); s.gc = .3; s.tulis = ['DUAAARRR!!!', '#ff7a2f', t]; } const u = clamp((t - s.T2) / 1.25); v.y = S(u * Math.PI) * .95; v.anim = u < 1 ? 'terpental' : 'terkapar'; if (u < 1 && Math.random() < .8) Pk.tambah({ x: v.x + rand(-.3, .3), y: v.y + 1, z: v.z + rand(-.3, .3), vy: .5, l: rand(.7, 1.3), s0: .16, s1: .6, c: [.22, .2, .22], a: .7, sel: 'asap' }); if (u >= 1 && !s.g) { s.g = 1; Snd.play('jegluk'); s.gc = .12; s.tulis = ['GUBRAK!', '#ffd23f', t]; } },
    benda(s, t, L, papan) { if (t > s.T2) return; const [x, y, z] = this.pos(s, t), a = arahLayar(x, y, z, s.arah); L.push([x, z, () => { papan('cahaya', x, y, z, .6, .6, 0, .7, [1, .6, .25], 1); papan('rrudal', x, y, z, .3 * a[1], .3, a[0]); }]); },
    cam(s, t) { const v = G.v; if (t < s.T1) { const p = this.pos(s, t), u = t / s.T1, d = s.arah, k = [-d[2], d[0]], m = s.sis ||= sinar(p[0], p[1], p[2], k[0], 0, k[1], 1.2)[0] > .8 ? 1 : -1; return miring(camKe(p[0] - d[0] * lerp(.95, 1.5, u) + k[0] * .5 * m, p[1] - d[1] + .28, p[2] - d[2] * lerp(.95, 1.5, u) + k[1] * .5 * m, p[0] + d[0] * 2, p[1] - .05, p[2] + d[2] * 2, 1.05), lerp(-.16, .1, u) * m); } if (t < s.T2) return kamLaga(v.x, v.z, s.a + .32, Math.min(1.4, s.Dn), 1.5, 1.42, lerp(.9, .72, (t - s.T1) / (s.T2 - s.T1)), .07); const u = clamp((t - s.T2) / (s.d - s.T2)); return kamLaga(v.x, v.z, s.a + lerp(-.3, .3, u), s.Dn, 1.5, lerp(1.25, .85, smooth(u)) + v.y * .35, 1, lerp(.08, -.04, u)); },
    akhir() { const v = G.v; v.y = 0; lukaiRahasia('rudal', [v.x, 1.2, v.z]); } },
  /* ---- Surat Peringatan beterbangan lalu menempel ---- */
  spk: { d: 3.6, jeda: 0, sela: 1,
    siap(s) { const v = G.v; if (v.duo) lepasKorban(true); s.aktor = [v]; s.f = v; s.a0 = arahKe(v, G.hero); s.D = 1.95; v.hadap = s.a0; v.y = 0; v.anim = 'takut'; v.kertasT = 0; },
    tiap(s, t) { const v = G.v; v.anim = t < 1 ? 'takut' : 'pusing'; if (t > (s.n || 0) * .09 && t < 1) { s.n = (s.n || 0) + 1; if (s.n % 2) Snd.play('tok'); Pk.tambah({ x: v.x + rand(-1, 1), y: rand(1.6, 2.4), z: v.z + rand(-1, 1), vx: rand(-.6, .6), vz: rand(-.6, .6), vy: -.3, g: .6, dr: 1, l: rand(1, 2), s0: .15, s1: .14, sel: 'spk', vr: rand(-5, 5) }); } if (t > 1 && !s.k) { s.k = 1; v.kertasT = 9; Snd.play('dentum'); s.gc = .1; s.tulis = ['DI-SP!', '#4d9be0', t]; } if (t > 1.25 && !s.b) bicaraLaga(s, 'Gua direktur, woy! Masa di-SP?', 'kokop', v); },
    benda(s, t, L, papan) { if (t > 1) return; const v = G.v, dx = S(s.a), dz = -C(s.a); TEMPEL_SPK.forEach(([a, b, r], i) => { const u = clamp((t - i * .09) / .28); if (u <= 0) return; const q = lerp(1.6, .14, u), sm = a + (1 - u) * (i % 2 ? .9 : -.9), x = v.x + dx * q - dz * sm, z = v.z + dz * q + dx * sm, y = b + (1 - u) * .3; L.push([x, z, () => papan('spk', x, y, z, .17, .17, r + (1 - u) * 7)]); }); },
    cam(s, t) { const v = G.v, w = smooth((t - .9) / .6); return kamLaga(v.x, v.z, s.a + lerp(.35, -.2, clamp(t / s.d)), s.Dn * lerp(1.05, .82, w), 1.5, lerp(1.2, 1.36, w), .85, lerp(-.06, .06, clamp(t / s.d))); },
    akhir() { const v = G.v; lukaiRahasia('spk', [v.x, 1.2, v.z]); } },
  /* ---- kopi panas basi ---- */
  kopi: { d: 3.6, jeda: 0, sela: 1,
    siap(s) { const v = G.v; if (v.duo) lepasKorban(true); s.aktor = [v]; s.f = v; s.a0 = arahKe(v, G.hero); s.D = 1.95; v.hadap = s.a0; v.y = 0; v.anim = 'ejek'; v.kertasT = 0; },
    laju: t => t < .6 ? .7 : 1,
    tiap(s, t) { const v = G.v; if (t < .5) return; if (!s.k) { s.k = 1; v.kopiT = 9; siramKopi(v.x + S(s.a) * .2, 1.55, v.z - C(s.a) * .2); s.gc = .12; s.tulis = ['CROOOT!', '#8fbf3a', t]; } v.anim = t < 1.1 ? 'kumur' : t < 2.5 ? 'jijik' : 'lemas'; if (t > 1 && !s.b) bicaraLaga(s, 'Huek! Kopi basi! Ini seduhan tahun lalu!', 'kokop', v); if (Math.random() < .35) Pk.tambah({ x: v.x + pick([-1, 1]) * rand(.2, .5), y: rand(1, 1.7), z: v.z + rand(-.1, .1), vy: rand(.4, .8), l: rand(.6, 1.1), s0: .07, s1: .24, c: [.62, .82, .3], a: .4, sel: 'asap' }); },
    benda(s, t, L, papan) { if (t > .52) return; const v = G.v, u = t / .52, q = lerp(1.7, .2, u), x = v.x + S(s.a) * q - C(s.a) * -.5 * (1 - u), z = v.z - C(s.a) * q + S(s.a) * .5 * (1 - u), y = 1.5 + S(u * Math.PI) * .25; L.push([x, z, () => papan('kopibasi', x, y, z, .17, .17, -u * 2.2)]); },
    cam(s, t) { const v = G.v, w = smooth((t - .6) / .6); return kamLaga(v.x, v.z, s.a + lerp(-.35, .2, clamp(t / s.d)), s.Dn * lerp(1.05, .84, w), 1.5, lerp(1.25, 1.36, w) - smooth((t - 2.5) / .5) * .3, .85, lerp(.06, -.06, clamp(t / s.d))); },
    akhir() { const v = G.v; lukaiRahasia('kopi', [v.x, 1.2, v.z]); } }
};
/* tempat kertas menempel di badan: geser samping, tinggi, putar */
const TEMPEL_SPK = [[.02, 1.52, .12], [-.2, 1.2, -.3], [.2, 1.12, .4], [-.03, .88, -.1], [.24, .78, .2], [-.22, 1.62, .5], [-.2, .58, .25], [.14, .45, -.3]];
const bibirAir = (L, papan, x, y, z, s) => L.push([x, z, () => { papan('cahaya', x, y, z, s * 2.4, s * 2.4, 0, .8, [.3, .72, .96]); papan('cahaya', x, y + s * .2, z, s, s, 0, .9, [.92, .99, 1]); }]);
const kamLaga = (x, z, a, D, y, ty, fov = .85, r = 0) => miring(camKe(x + S(a) * D, y, z - C(a) * D, x, ty + .07, z, fov), r);
/* sudut putar dan pemendekan sebuah arah di layar, supaya hidung rudal menghadap arah terbangnya */
function arahLayar(x, y, z, d) { const k = D3, a = d[0] * k.kn[0] + d[2] * k.kn[2], b = d[0] * k.at[0] + d[1] * k.at[1] + d[2] * k.at[2]; return [Math.atan2(b, a), clamp(Math.hypot(a, b) * 1.15, .5, 1)]; }
/* tanda bau: asam lambung komodo dan gorengan basi */
function bauGelombang(c, t, col) { for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * 44, -64); c.bezierCurveTo(i * 44 + 20, -84 - S(t * 6 + i) * 4, i * 44 - 20, -100, i * 44 + 4, -124); for (const [w, k] of [[16, INK], [9, col]]) { c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = k; c.stroke(); } } }
function tandaKomodo(c, t) { bauGelombang(c, t, '#a8f04a'); c.lineJoin = 'round'; line(c, 78, 4, 132 + S(t * 14) * 8, -8, 13, INK); line(c, 78, 4, 132 + S(t * 14) * 8, -8, 7, '#ff5a78'); c.beginPath(); c.moveTo(-128, 74); c.quadraticCurveTo(-122, -40, -40, -52); c.quadraticCurveTo(20, -58, 58, -28); c.quadraticCurveTo(108, -14, 104, 8); c.quadraticCurveTo(60, 26, 8, 24); c.quadraticCurveTo(60, 34, 90, 26); c.quadraticCurveTo(70, 56, 10, 56); c.lineTo(0, 76); c.closePath(); fs(c, '#8a9a5a', 8); ell(c, 4, -26, 15, 14, '#fff3b0', 5); ell(c, 8, -25, 4, 10, INK); ell(c, 88, -8, 4, 3, INK); for (const [x, y] of [[-88, 10], [-62, 40], [-52, -14], [-96, 46], [-28, 22]]) ell(c, x, y, 8, 6, '#6b7a3f'); for (const x of [18, 38, 58]) poly(c, [[x, 24], [x + 11, 22], [x + 6, 36]], '#fff', 3); for (const x of [30, 62]) { const y = 62 + (t * 60 + x) % 34; ell(c, x, y, 7, 11, '#a8f04a', 4); } text(c, 'ASAM KOMODO!', 0, 138, 58, { w: 800, col: '#c8ff7a', out: 14 }); }
function tandaGorengan(c, t) { bauGelombang(c, t, '#d9b25a'); ell(c, 0, 52, 124, 34, '#e9e3d2', 8); for (const [x, y, r] of [[-58, 18, -.3], [52, 20, .4], [-4, -6, .1]]) { c.save(); c.translate(x, y); c.rotate(r); rr(c, -48, -26, 96, 52, 24); fs(c, '#b98232', 8); for (const [a, b] of [[-24, -6], [4, 8], [26, -8], [-6, -14]]) ell(c, a, b, 7, 5, '#8a5a1e'); ell(c, 14, 12, 11, 8, '#7fa84a', 3.5); ell(c, -30, 8, 8, 6, '#7fa84a', 3.5); c.restore(); } for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, x = C(a) * 96, y = -30 + S(a * 1.7) * 34; ell(c, x - 6, y - 7, 7, 5, '#fff', 3); ell(c, x + 6, y - 7, 7, 5, '#fff', 3); ell(c, x, y, 8, 6, INK); } text(c, 'GORENGAN BASI!', 0, 138, 56, { w: 800, col: '#ffcf5a', out: 14 }); }

function bolehAdegan(j) { const g = G, q = g.lagaT ||= {}, L = LAGA[j]; if (g.bos && !['jurus', 'temu', 'ubah', 'asap', 'zombi'].includes(j)) return false; /* adegan lain dirancang untuk badan ukuran biasa */ return adeganNyala() && D3.hidup && g.phase === 'main' && !g.laga && !g.tonton && g.t - (q.semua ?? -99) > L.sela && g.t - (q[j] ?? -99) > L.jeda; }
/* cari arah kamera yang tidak terhalang dinding atau perabot tinggi */
function sudutLaga(x, z, a0, D, y = 1.42) { let br = [a0, 0]; const jr = a => Math.min(...[-.3, 0, .3].map(q => sinar(x, y, z, S(a + q), 0, -C(a + q), D + .5)[0])); for (const q of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.5, -1.5, 2, -2, 2.6, -2.6, 3.1]) { const d = jr(a0 + q); if (d > D + .2) return [a0 + q, D]; if (d > br[1] + .25) br = [a0 + q, d]; } return [br[0], clamp(br[1] - .2, .85, D)]; }
function mulaiLaga(j, o = {}) {
  const g = G, L = LAGA[j], s = g.laga = { j, t: 0, d: L.d, tok: [], hilang: [], gc: 0, ...o }; g.lagaT ||= {}; g.lagaT[j] = g.t; g.umum.length = 0; Fx.clear(); Pk.p.length = 0; g.telan = g.merah = 0; g.lukaArah = null; g.goyang = 0; In.tap = In.roll = In.reload = false; L.siap(s); if (j !== 'jurus' && j !== 'temu') g.zona.length = 0;
  const [a, D] = sudutLaga(s.f.x, s.f.z, s.a0, s.D, j === 'temu' ? s.y + .5 : j === 'gorengan' ? .8 : 1.42); s.a = a; s.Dn = D; const semua = [g.v, g.gb, ...g.warga, ...g.decoy]; for (const t of semua) if (t.tampak && !s.aktor.includes(t)) { const x = t.x - s.f.x, z = t.z - s.f.z, r = Math.hypot(x, z); if (r < .55 || r < D + .7 && (x * S(a) - z * C(a)) / r > .1) { t.tampak = false; s.hilang.push(t); } }
  if (L.tata) L.tata(s); for (const t of s.aktor) { t.tajam = .95; t.umur = 99; t.tampak = true; } kameraLaga(s); D3.aturCam(); for (const t of s.aktor) t.langkah(.2); giliranLukis(s.aktor, true); Snd.play('wus');
}
function kameraLaga(s) { const q = s.gc; Object.assign(D3.cam, LAGA[s.j].cam(s, s.t)); if (q > .002) { D3.cam.yaw += rand(-q, q) * .4; D3.cam.pitch += rand(-q, q) * .4; } }
function bicaraLaga(s, kata, siapa, o, rendah) { s.b = 1; s.balon = { kata, o, t: s.t, rendah }; Ucap.diam(); Ucap.kata(kata, { siapa, sela: true, utama: true }); }
function updLaga(dt) {
  const g = G, s = g.laga, L = LAGA[s.j], h = g.hero; s.t += dt; g.t += dt; h.fire = 0; In.reload = false; if ((In.roll || In.tap) && s.t > .9) s.t = s.d; In.roll = In.tap = false; const d = dt * (L.laju ? L.laju(s.t) : 1);
  if (s.t < s.d) { L.tiap(s, s.t, d); s.gc = damp(s.gc, 0, 7, dt); kameraLaga(s); D3.aturCam(); for (const t of s.aktor) { t.umur = 99; t.langkah(d); } Pk.update(d); Fx.update(dt); giliranLukis(s.aktor, KUAL < 2); return; }
  if (L.tutup) L.tutup(s); for (const t of s.hilang) t.tampak = true; for (const t of s.aktor) { t.tajam = 0; t.umur = 99; } g.laga = null; g.lagaT.semua = g.t; h.inv = Math.max(h.inv, 1.6); D3.cam.roll = 0; D3.cam.fov = 1.02; kameraMata(0); g.lompatLukis = 1; giliranLukis(semuaTokoh(g).filter(t => t.d < 14), KUAL < 2); if (L.akhir) L.akhir(s); if (s.habis) s.habis();
}
function gbrLaga(c) {
  const g = G, s = g.laga, L = LAGA[s.j], t = s.t, m = Math.min(1, t * 7, (s.d - t) * 7), h = 88 * m; Fx.draw(c); vinyet(c);
  if (s.tulis && t - s.tulis[2] < .95 && t >= s.tulis[2]) { const [q, col, a] = s.tulis, u = t - a, z = Math.min(190, 1500 / q.length + 40); sfxText(c, q, W / 2, s.j === 'temu' ? 250 : H - 215, z, col, -.05, backOut(u / .2) * (1 + u * .06), Math.min(1, (.95 - u) * 5)); } if (s.j === 'temu' && t > 1.05) sfxText(c, 'SENJATA RAHASIA!', W / 2, 250, 120, SENJATA_R[s.jenis].col, -.03, backOut((t - 1.05) / .22));
  const b = s.balon; if (b) { const p = D3.layar(b.o.x, b.o.y + (b.rendah ? .7 : 1.45), b.o.z), k = backOut(clamp((t - b.t) / .22)); s.sisiB ||= p[0] > W / 2 + 40 ? -1 : 1; const x = clamp(p[0] + s.sisiB * 610, 440, W - 440); if (p[2] > .1) balloon(c, b.kata, x, 330, { kind: 'shout', size: 58, max: 560, sc: k, tx: p[0] + s.sisiB * 90, ty: p[1] }); }
  if (L.papan) L.papan(c, s, t); c.fillStyle = '#0d080f'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); if (t > .9 && s.d - t > .4) text(c, Pt.touch ? 'KETUK UNTUK LANJUT' : 'KLIK UNTUK LANJUT', W - 40 - SA, H - 40, 28, { al: 'right', col: 'rgba(255,246,220,.75)', w: 800 }); if (t < .12) { c.fillStyle = `rgba(255,255,255,${1 - t / .12})`; c.fillRect(0, 0, W, H); }
}
/* kertas dan noda kopi yang masih menempel di badan sesudah adegan */
function gambarTempelan(L, papan) {
  const v = G.v; if (!v.tampak || v.duo) return; const k = D3, x0 = v.x - k.dp[0] * .16, z0 = v.z - k.dp[2] * .16, rebahan = v.anim === 'terkapar' || v.anim === 'ko'; if (rebahan) return;
  if (v.kertasT > 0) for (const [a, b, r] of TEMPEL_SPK) { const x = x0 + k.kn[0] * a, z = z0 + k.kn[2] * a, y = v.y + b + S(G.t * 9 + a * 20) * .008; L.push([x, z, () => papan('spk', x, y, z, .16, .16, r + S(G.t * 7 + b * 9) * .06, Math.min(1, v.kertasT * 2))]); }
  if (v.kopiT > 0) for (const [a, b, s] of [[-.05, 1.08, .3], [.12, 1.3, .2], [-.12, .82, .22]]) { const x = x0 + k.kn[0] * a, z = z0 + k.kn[2] * a; L.push([x, z, () => papan('noda', x, v.y + b, z, s, s, a * 9, Math.min(.75, v.kopiT), [.34, .2, .08])]); }
}
/* benda bersinar di kantor */
function gambarRahasia(L, papan) { for (const b of G.rahasia) { if (G.laga && G.laga.j === 'temu' && Math.hypot(b.x - G.laga.x, b.z - G.laga.z) < .1) continue; const q = SENJATA_R[b.jenis], c = warnaRGB(q.col), y = b.y + .46 + S(b.t * 2.6) * .05; L.push([b.x, b.z, () => { papan('cahaya', b.x, 2, b.z, .5, 2.5, 0, .5 + .15 * S(b.t * 5), c, 1); papan('cahaya', b.x, 2, b.z, .2, 2.3, 0, .85, [1, .9, .5], 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + b.t * .9; papan('garis', b.x + C(a) * .5 * D3.kn[0], y + S(a) * .5, b.z + C(a) * .5 * D3.kn[2], .22, .07, a, .8, [1, .85, .35], 1); } papan('cahaya', b.x, y, b.z, .85 + S(b.t * 5) * .08, .85, 0, .9, c, 1); papan(q.sel, b.x, y, b.z, .38, .38, S(b.t * 2) * .16); }]); } }

/* ---------- pilihan senjata rahasia di layar ---------- */
function ikonRahasia(c, n, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); GBR_R[n](c); c.restore(); }
const bintangR = (c, q) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? q * .46 : q; c.lineTo(C(a) * r, S(a) * r); } c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = q * .2; c.strokeStyle = INK; c.stroke(); };
const punyaR = () => G && G.tas ? URUT_R.filter(n => G.tas[n] > 0) : [];
function letakSlot(i) { const r = PAD.rI * .92; return [PAD.fT[0] + PAD.rT - r - i * (r * 2 + 14), PAD.fT[1] - PAD.rT - r - 20, r]; }
/* tombol sentuh: hanya muncul untuk senjata yang dimiliki */
function gbrSlotSentuh(c) { punyaR().forEach((n, i) => { const [x, y, r] = letakSlot(i), on = G.pilih === n; c.globalAlpha = on ? 1 : .88; ell(c, x, y, r, r, on ? '#ffd23f' : '#fff6dc', on ? 9 : 6); ikonRahasia(c, n, x, y - r * .08, r / 78); ell(c, x + r * .7, y - r * .68, r * .3, r * .3, '#e5342a', 4); text(c, G.tas[n], x + r * .7, y - r * .68 + 2, r * .4, { w: 800, col: '#fff' }); text(c, on ? 'SIAP!' : SENJATA_R[n].pendek, x, y + r * .84, r * .33, { w: 800, col: '#fff', out: 8 }); c.globalAlpha = 1; }); }
function tekanSlot(x, y) { const L = punyaR(); for (let i = 0; i < L.length; i++) { const [a, b, r] = letakSlot(i); if (Math.hypot(x - a, y - b) < r * 1.08) { pilihRahasia(L[i]); return true; } } return false; }
/* komputer: tiga kotak di atas papan peluru */
function gbrSlotLayar(c) { if (Pt.touch) return; URUT_R.forEach((n, i) => { const x = W - 372 + i * 122, y = H - 188, a = G.tas[n], on = G.pilih === n; c.save(); c.globalAlpha = a ? 1 : .42; rr(c, x - 54, y - 50, 108, 100, 14); fs(c, on ? '#ffd23f' : 'rgba(255,246,220,.94)', on ? 7 : 5); ikonRahasia(c, n, x + 4, y - 2, .62); ell(c, x - 40, y - 36, 17, 17, INK); text(c, i + 1, x - 40, y - 34, 25, { col: '#fff', w: 800 }); if (a) { ell(c, x + 42, y + 36, 17, 17, '#e5342a', 4); text(c, a, x + 42, y + 38, 24, { col: '#fff', w: 800 }); } c.restore(); }); }
/* komputer: petunjuk dua langkah di atas kotak senjata, hilang sesudah dipakai */
function tutsTombol(c, x, y, s, nyala) { const t = nyala ? Math.max(0, S(T * 7)) * 5 : 0; rr(c, x - 30, y - 26, 60, 60, 12); fs(c, '#b9a67e', 5); rr(c, x - 30, y - 34 + t, 60, 58, 12); fs(c, nyala ? '#fff' : '#efe3c2', 5); text(c, s, x, y - 3 + t, 40, { w: 800 }); }
function ikonTikus(c, x, y, nyala) { rr(c, x - 25, y - 36, 50, 72, 24); fs(c, '#fff', 5); c.save(); rr(c, x - 25, y - 36, 50, 72, 24); c.clip(); if (nyala && S(T * 7) > -.3) { c.fillStyle = '#e5342a'; c.fillRect(x - 25, y - 36, 25, 32); } c.fillStyle = INK; c.fillRect(x - 2, y - 36, 4, 32); c.fillRect(x - 25, y - 6, 50, 4); c.restore(); }
function gbrTunjuk(c) {
  const g = G, q = g.tunjuk; if (Pt.touch || g.phase !== 'main' || g.laga) return; const n = g.pilih || q && q.n; if (!n || !g.tas[n]) return; if (!g.pilih && g.t - q.t > 16) { g.tunjuk = null; return; }
  const s = SENJATA_R[n], no = URUT_R.indexOf(n) + 1, siap = !!g.pilih, w = 436, x = W - 40 - w, y = H - 432, m = x + 58, u = siap ? 1 : backOut(Math.min(1, (g.t - q.t) / .3)); c.save(); c.translate(x + w, y + 176); c.scale(u, u); c.translate(-x - w, -y - 176);
  panel(c, x, y, w, 176, siap ? '#ffe27a' : '#fff6dc', 18); if (siap) ikonTikus(c, m, y + 66, true); else tutsTombol(c, m, y + 66, no, true);
  text(c, siap ? 'KLIK KIRI untuk menembak' : 'Tekan angka ' + no, m + 50, y + 50, siap ? 29 : 36, { al: 'left', w: 800, col: '#b3262e' }); text(c, siap ? 'Arahkan ke Kokop-nyong Man' : 'untuk memegang ' + s.nama, m + 50, y + 88, Math.min(27, 560 / (siap ? 26 : 15 + s.nama.length) * 1.15), { al: 'left', w: 800 });
  c.fillStyle = 'rgba(43,34,51,.2)'; c.fillRect(x + 22, y + 116, w - 44, 3); text(c, siap ? 'Tekan ' + no + ' lagi: kembali ke senjata biasa' : 'Lalu KLIK KIRI untuk menembak', x + w / 2, y + 146, 25, { w: 800, col: '#6a4a2a' }); c.restore();
}
function gbrPeluruR(c, px, py) { const n = G.pilih, q = SENJATA_R[n]; panel(c, px - 176, py - 46, 352, 92, '#ffe27a', 16); ikonRahasia(c, n, px - 122, py + 1, .68); text(c, q.nama, px - 72, py - 14, Math.min(31, 350 / q.nama.length), { al: 'left', w: 800 }); text(c, Pt.touch ? 'KETUK TEMBAK' : 'KLIK UNTUK MENEMBAK', px - 72, py + 20, 21, { al: 'left', w: 800, col: '#8a5a2a' }); text(c, 'x' + G.tas[n], px + 142, py + 6, 44, { w: 800 }); }

/* ============================================================
   SINEMATIK TAMBAHAN DI BALAPAN
   ============================================================ */
const bolehFilmB = (n, jeda, sela = 12) => { const r = R; r.filmT ||= {}; return adeganNyala() && Kota.on && r.phase === 'main' && !r.film && r.hp > 0 && r.k.hp > 0 && r.t - (r.sinT ?? -99) > sela && r.t - (r.filmT[n] ?? -99) > jeda && r.pos > 160 && r.pos + r.k.gap < r.q.jarak - 200; };
function mulaiFilmB(n, o) { const r = R; r.sinT = r.t; (r.filmT ||= {})[n] = r.t; r.inv = Math.max(r.inv, o.d * .6 + 1); r.film = { n, t: 0, gaya: 'pose', ...o }; }
const lajuB = (d, pelan) => t => t < .12 ? .8 : t < d - .4 ? pelan : lerp(pelan, 1, smooth((t - d + .4) / .4));
/* bibir keseleo: mobilnya ditembaki terus sampai mulutnya miring */
function sinemaKeseleo() {
  const r = R, k = r.k, s = k.x > 0 ? -1 : 1, d = 3.2; k.st = 'jalan'; k.L = []; k.jr = null; k.M = null; k.t = Math.max(k.t, 2.4); Snd.play('melesat');
  mulaiFilmB('keseleo', { d, kata: '', col: '#ffd23f', laju: lajuB(d, .22),
    cam(f) { const u = clamp(f.t / d), w = smooth((f.t - .6) / .5), a = lerp(-.55, .5, u) * s, D = lerp(4.4, 3.3, w); return camKota(r.pos + k.gap - C(a) * D, clamp(k.x + S(a) * D, -8, 8), 2.05, r.pos + k.gap, k.x, 1.6, lerp(.86, .7, w), S(f.t * 2) * .05); },
    tiap(f, dt) { f.goyang = 1; if (f.t < .75) { k.rig.play('kena'); if (f.t > (f.i || 0) * .1) { f.i = (f.i || 0) + 1; k.rig.at = 0; k.goyang = 1; percikB(k.x + rand(-.4, .4), k.gap - .8, 2.1, 9, () => pick([[1, .95, .6], [1, .7, .3]]), 5); Snd.play('kena'); } return; } k.rig.play('keseleo'); k.rig.keseleo = Math.min(1, (k.rig.keseleo || 0) + dt * 6); if (!f.b) { f.b = 1; f.kata = 'KRETEK!'; f.kt = 0; f.ucap = [KT_KESELEO, 'kokop', f.t + .15]; Snd.play('jegluk'); Snd.play('ciut'); r.shake = 14; } },
    habis() { k.rig.play('takut'); k.oli = Math.max(k.oli || 0, .8); } });
}
/* pengejaran: tiga sudut kamera bergantian */
function sinemaKejar() {
  const r = R, k = r.k, n = r.kejN = (r.kejN ?? -1) + 1, s = r.x > k.x ? 1 : -1, j = n % 3, d = j === 1 ? 4.9 : 2.7, tengah = () => r.pos + k.gap / 2; Snd.play('melesat'); Snd.play(j === 1 ? 'bakso' : 'turbo');
  const garis = f => { for (let i = 0; i < 3; i++) asapB(r.x + rand(-6, 6), rand(-4, k.gap + 6), rand(.3, 3), { sel: 'garis', garis: 1.6, c: [1, 1, 1], a: .5, vz: -46, l: .22, s0: .03, s1: .02, add: .6 }, 0); };
  const peluru = (f, Sn, balik) => { const c = warnaRGB(r.w.col.length === 7 ? r.w.col : '#ffd23f'); for (let i = 0; i < 6; i++) { const u = (f.t * 2.1 + i / 6) % 1, x = lerp(r.x + .3, k.x, u), z = lerp(.9, k.gap - 1.6, u), y = lerp(1.6, 1.6, u) + S(u * Math.PI) * .25; Sn.push([x, z, y, .75, c, .85], [x, z, y, .3, [1, 1, .9], 1]); } };
  if (j === 0) mulaiFilmB('kejar', { d, kata: 'KEJAR DIA!!', col: '#ffb52e', gaya: 'pose', laju: lajuB(d, .42), ucap: ['Berhenti, Rudiee! Bibirmu kena tilang!', 'h' + r.hi, .35], /* kamera rendah di pinggir jalan, menyusul dari belakang ke depan */
    cam(f) { const u = smooth(f.t / d); return camKota(r.pos + lerp(-3.4, k.gap * .72, u), clamp((r.x + k.x) / 2 + s * 5.4, -7.2, 7.2), lerp(.7, 1.35, u), r.pos + lerp(2, k.gap * .9, u), lerp(r.x, k.x, .35 + u * .4), 1.25, .98, lerp(.1, -.08, u) * s); }, tiap(f) { garis(f); k.rig.play('ejek'); }, habis() { } });
  else if (j === 1) mulaiFilmB('kejar', { d, kata: 'DOR! DOR! DOR!', col: '#ff7a2f', gaya: 'pose', laju: lajuB(d, .2), /* duel: dari depan jagoan, lalu berayun ke mobil Kokop yang kena berondong */
    cam(f) { const u = smooth((f.t - .95) / .7), a = camKota(r.pos + 4.2, clamp(r.x + 1.9 * s, -7, 7), 1.35, r.pos, r.x, 1.25, .84, .08 * s), b = camKota(r.pos + k.gap - 5.4, clamp(k.x - 2.7 * s, -7, 7), 2.3, r.pos + k.gap, k.x, 1.7, .86, -.07 * s); if (u <= 0) return a; if (u >= 1) return b; return f.t < 1.3 ? a : b; },
    benda(add, Sn) { if (this.t < 2.2) peluru(this, Sn); if (this.t < 1.3) Sn.push([r.x + .3, .9, 1.65, 1 + S(this.t * 60) * .5, [1, .85, .4], .9]); },
    tiap(f) { r.nyala = f.t < 1.3 && S(f.t * 50) > 0 ? .9 : 0; if (f.t > 2.7) k.rig.play('takut'); else if (f.t < 2.2 && f.t > (f.i || 0) * .14 + .1) { f.i = (f.i || 0) + 1; Snd.play(f.i % 2 ? r.w.sfx : 'kena'); if (f.t > 1.2) { k.goyang = 1; k.rig.play('kena'); k.rig.at = 0; percikB(k.x + rand(-.6, .6), k.gap - 1.7, rand(.9, 2), 10, () => pick([[1, .95, .6], [1, .7, .3]]), 7); r.shake = Math.max(r.shake, 7); } } if (f.t > 1.35 && !f.b) { f.b = 1; f.ucap = ['Woy jangan tembak, ini mobil pinjeman dari Hibank', 'kokop', f.t + .1]; } },
    habis() { r.nyala = 0; if (r.phase === 'main') { tambahSkor(300, W / 2, 560); kenaMusuh(r.k.max * .02, pj(k.x, k.gap, 1.6), ''); } } });
  else mulaiFilmB('kejar', { d, kata: 'NGEEENG!!', col: '#ffd23f', gaya: 'pose', laju: lajuB(d, .45), ucap: ['Kejar terus, sampai bensinmu habis!', 'kokop', .4], /* dari udara lalu menukik ke wajah Kokop yang mengejek */
    cam(f) { const u = smooth(f.t / (d * .8)); return camKota(lerp(r.pos - 7, r.pos + k.gap - 4.6, u), lerp(s * 5, k.x + 1.3 * s, u), lerp(7.6, 2.3, u), lerp(tengah(), r.pos + k.gap, u), lerp((r.x + k.x) / 2, k.x, u), lerp(.6, 1.9, u), lerp(1.05, .8, u), lerp(.2, 0, u) * s); }, tiap(f) { garis(f); k.rig.play('ejek'); }, habis() { } });
}
/* lompatan gerak lambat, dilihat dari depan bawah */
function sinemaLompat() { const r = R, s = r.x > 0 ? -1 : 1, d = 1.75; Snd.play('melesat'); mulaiFilmB('lompat', { d, kata: 'WUUUIIIH!', col: '#8fe08a', gaya: 'pose', laju: t => t < 1.25 ? .4 : lerp(.4, 1, (t - 1.25) / .5), cam(f) { const u = smooth(f.t / d); return camKota(r.pos + lerp(4.6, 1.6, u), clamp(r.x + lerp(2.4, 3.6, u) * s, -7, 7), .45, r.pos + .2, r.x, .9 + r.y * .8, .95, lerp(-.14, .06, u) * s); }, habis() { } }); }
/* mobil bakwan Nazrul berputar dan berasap */
function sinemaNazrul() { const r = R, N = r.nz, s = N.x > 0 ? -1 : 1, d = 2.5; let z = N.z, x = N.x; mulaiFilmB('nazrul', { d, kata: 'MOBIL NAZRUL GAMING KO!', col: '#8fe08a', gaya: 'pose', laju: lajuB(d, .4), cam(f) { if (r.nz === N) { z = N.z; x = N.x; } const u = clamp(f.t / d); return camKota(z - lerp(7.4, 6.2, u), clamp(x + lerp(1, 4.2, u) * s, -7, 7), lerp(1.4, 2.5, u), z, x, 1.3 + (N.gy || 0) * .5, .92, lerp(.1, -.06, u)); }, habis() { } }); }
/* dipanggil tiap langkah balapan: menghitung hujan peluru dan memilih saat yang pas */
function picuFilmB(dt) {
  const r = R, k = r.k; r.hujam = Math.max(0, (r.hujam || 0) - dt * 1.6); if (k.rig.keseleo && !(r.film && r.film.n === 'keseleo')) k.rig.keseleo = Math.max(0, k.rig.keseleo - dt * .5); if (r.phase !== 'main' || r.film) return; const tenang = k.st === 'jalan' && !k.jr && !k.M && !k.L.length && !(r.nz && r.nz.sr) && !(k.oli > 0) && !r.P.length;
  if (r.hujam > 9 && !k.M && k.st !== 'cium' && bolehFilmB('keseleo', 26)) { r.hujam = 0; sinemaKeseleo(); return; }
  if (tenang && k.gap < 19 && k.gap > 7.5 && r.y <= 0 && r.t > 6 && bolehFilmB('kejar', 20, 10.5) && !r.E.some(e => !e.J.bonus && !e.J.hias && e.z > r.pos + 1 && e.z < r.pos + 13 && Math.abs(e.x - r.x) < e.J.w + 1)) sinemaKejar();
}
/* balon ucapan di dalam sinematik balapan */
function gbrUcapB(c, f) { const u = f.ucap; if (!u || f.t < u[2]) return; const r = R, k = r.k; if (!u[3]) { u[3] = 1; Ucap.diam(); Ucap.kata(u[0], { siapa: u[1], sela: true, utama: true }); } const kk = u[1] === 'kokop', p = kk ? pj(k.x, k.gap, 2.3) : pj(r.x, .1, 1.75 + r.y), a = backOut(clamp((f.t - u[2]) / .22)); if (p[2] < 1) return; const px = clamp(p[0], 60, W - 60); f.sisiB ||= px > W / 2 ? -1 : 1; if (Math.abs(clamp(px + f.sisiB * 600, 430, W - 430) - px) < 470) f.sisiB *= -1; balloon(c, u[0], clamp(px + f.sisiB * 600, 430, W - 430), 330, { kind: 'shout', size: 56, max: 540, sc: a, tx: px + f.sisiB * 80, ty: clamp(p[1], 200, H - 160) }); }
