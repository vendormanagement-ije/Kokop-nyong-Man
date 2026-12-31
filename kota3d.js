'use strict';
/* ============================================================
   KOTA 3D (mode balapan): mesin dunia
   Jalan disusun dari potongan 48 meter. Tiap potongan memakai cetakan lurus (lihat kota.js) yang
   dibengkokkan mengikuti tikungan dan tanjakan langsung di kartu grafis, jadi kota sepanjang
   beberapa kilometer tetap ringan. Sumbu cetakan: x ke kanan, y ke atas, maju = -z (0 sampai -48).
   ============================================================ */
const PJG = 48;
/* suasana per level: arah matahari, warna cahaya, langit, tanah, kabut (= warna kaki langit), kepekatan kabut */
const CUACA = [
  { sun: [.4, .86, .3], cHari: [1.24, 1.1, .84], cLangit: [.6, .68, .8], cTanah: [.5, .45, .41], kabut: [.76, .87, .93], zen: [.24, .55, .86], pekat: .0034, malam: 0, org: [1.04, 1.02, .98], bayang: .5 },
  { sun: [-.62, .3, -.68], cHari: [1.7, 1.02, .54], cLangit: [.76, .6, .68], cTanah: [.5, .36, .34], kabut: [.99, .7, .43], zen: [.42, .36, .62], pekat: .0044, malam: .28, org: [1, .87, .78], bayang: .6 },
  { sun: [.3, .8, -.4], cHari: [.24, .28, .52], cLangit: [.36, .34, .62], cTanah: [.26, .19, .34], kabut: [.23, .15, .37], zen: [.05, .045, .16], pekat: .0062, malam: 1, org: [.72, .7, .92], bayang: .35 }
];

/* ---------- pembuat jaring dengan arah permukaan (untuk cahaya sungguhan) ----------
   13 angka per titik: posisi 3, gambar 2, arah 3, warna 3, nyala, kilap
   nyala: 0..1 menyala rata; >= 2 hanya bagian terang gambar yang menyala (jendela malam)
   kilap: 0..1 memantulkan langit; > 1 hanya bagian biru gambar (kaca) */
class JarK extends Jaring {
  segi(mat, a, b, c, d, col = '#ffffff', o = {}) {
    const V = this.isi(mat), P = [a, b, c, d].map(p => this._p(p)), k = typeof col === 'string' ? warnaRGB(col) : col, ny = o.nyala || 0, kl = o.kilap || 0;
    const u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]], w = Math.hypot(...u), h = Math.hypot(...v);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const q = Math.hypot(...n) || 1; n = n.map(x => x / q); if (o.arah) n = this._n(o.arah);
    const s = o.s || 1, g = o.g || [0, 0], U = o.uv || [[g[0], g[1] + h / s], [g[0] + w / s, g[1] + h / s], [g[0] + w / s, g[1]], [g[0], g[1]]], N = o.nn ? o.nn.map(x => this._n(x)) : null;
    const f = i => { const p = P[i], m = N ? N[i] : n, z = o.gelap && i < 2 ? o.gelap : 1; V.push(p[0], p[1], p[2], U[i][0], U[i][1], m[0], m[1], m[2], k[0] * z, k[1] * z, k[2] * z, ny, kl); };
    f(0); f(1); f(2); f(0); f(2); f(3); if (o.dua) { n = n.map(x => -x); f(0); f(2); f(1); f(0); f(3); f(2); }
  }
  _n(n) { const m = this.T; return m ? [m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]] : n; }
  _tri(mat, L, col, o) { const V = this.isi(mat), k = typeof col === 'string' ? warnaRGB(col) : col; for (const [p0, n0, u, v] of L) { const p = this._p(p0), n = this._n(n0); V.push(p[0], p[1], p[2], u || 0, v || 0, n[0], n[1], n[2], k[0], k[1], k[2], o.nyala || 0, o.kilap || 0); } }
  kulit() { }
  /* permukaan mulus dari deretan penampang (untuk bodi mobil, bibir, patung) */
  kulitMulus(mat, R, col, o = {}) {
    const m = R.length, n = R[0].length, ttp = o.tutup, G = (i, j) => R[clamp(i, 0, m - 1)][ttp ? (j + n) % n : clamp(j, 0, n - 1)], N = [], q = o.balik ? -1 : 1;
    for (let i = 0; i < m; i++) { N[i] = []; for (let j = 0; j < n; j++) { const a = G(i + 1, j), b = G(i - 1, j), c = G(i, j + 1), d = G(i, j - 1), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...w) || 1; N[i][j] = w.map(x => x / l * q); } }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < (ttp ? n : n - 1); j++) { const k = (j + 1) % n, w = typeof col === 'function' ? col(i, j) : col; if (!w) continue; const P = o.balik ? [R[i][k], R[i][j], R[i + 1][j], R[i + 1][k]] : [R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], M = o.balik ? [N[i][k], N[i][j], N[i + 1][j], N[i + 1][k]] : [N[i][j], N[i][k], N[i + 1][k], N[i + 1][j]]; this.segi(mat, ...P, Array.isArray(w) ? w[0] : w, { ...o, ...(Array.isArray(w) ? w[1] : {}), nn: M, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); }
    if (o.ujung) for (const [i, s] of [[0, -1], [m - 1, 1]]) { const r = R[i], c = [0, 1, 2].map(a => r.reduce((x, p) => x + p[a], 0) / n); for (let j = 0; j < (ttp ? n : n - 1); j++) { const k = (j + 1) % n, w = typeof o.ujung === 'string' ? o.ujung : col, A = s * q > 0 ? [r[j], r[k]] : [r[k], r[j]]; this.segi(mat, A[0], A[1], c, c, typeof w === 'string' ? w : '#333333', { ...o, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); } }
  }
}

const Kota = {
  siap: false, li: -1, on: false, tek: {}, jar: {}, buf: {}, pot: [], t: 0,
  mulai() {
    if (!D3.mulai() || !D3.hidup) return this.on = false; if (!this.p1) { this.pasang(); D3.ulang.push(() => { this.pasang(); this.li = -1; if (R && (scr === 'balap' || scr === 'film')) this.bangun(R.li); }); } return this.on = true;
  },
  pasang() {
    const der = D3.gl.getExtension('OES_standard_derivatives'); void der; this.tek = {}; this.jar = {}; this._ts = new Map(); this._tp = new Map();
    const FR = `precision highp float;uniform sampler2D tx,lm;uniform vec3 sun,cH,cL,cT,kab,zen,mj,ps;uniform vec4 sr;uniform float pek,mlm,wkt,al;uniform vec4 kp[3];uniform vec3 kc[3];varying vec3 P,N,Wn;varying vec2 U,M,L;varying float Y;
void main(){vec4 t=texture2D(tx,U);if(t.a<.45)discard;vec3 n=normalize(N),v=normalize(P),alb=t.rgb*Wn;float d=length(P);
vec3 lp=al>.5?texture2D(lm,L).rgb:vec3(1.,1.,1.),li=mix(cT,cL,n.y*.5+.5);float nd=max(dot(n,sun),0.),tn=al>.5&&n.y>.6&&Y<.6?1.:0.;
li+=cH*nd*mix(1.,lp.r,tn*(1.-step(.9,mlm)));if(mlm>.9&&al>.5)li+=lp*exp(-max(Y,0.)*.24)*2.5*max(.25,n.y*.6+.4);
vec3 c=alb*li;vec3 r=reflect(v,n);float fr=pow(1.-clamp(-dot(v,n),0.,1.),3.),kl=M.y>1.?(M.y-1.)*smoothstep(.015,.13,t.b-t.r):M.y;
if(kl>.01){vec3 lg=mix(kab,zen,smoothstep(-.02,.55,r.y));lg=mix(cT*.55,lg,smoothstep(-.12,.02,r.y));float sp=pow(max(dot(r,sun),0.),36.)*1.5;c=mix(c,lg*(1.-mlm*.35),kl*(.22+.7*fr));c+=cH*sp*kl*(1.-mlm*.7);}
float e=M.x>=2.?(M.x-2.)*smoothstep(.46,.8,t.r):M.x;c+=alb*e*1.25;
if(mlm>.2){vec3 q=P-ps;float a=dot(q,mj),b=length(q-mj*a);c+=(alb+.03)*vec3(1.05,.95,.7)*sr.x*smoothstep(.5,5.,a)*(1.-smoothstep(16.,52.,a))*exp(-pow(b/(a*.2+1.7),2.));}
for(int i=0;i<3;i++){vec3 q=P-kp[i].xyz;float a=dot(q,q);c+=(alb+.06)*kc[i]*kp[i].w*(.55+.45*max(dot(n,-normalize(q+1e-4)),0.))/(1.+a*.045);}
float f=1.-exp(-pow(d*pek,1.35)*1.55);vec3 kk=kab+cH*pow(max(dot(v,sun),0.),6.)*.22;c=mix(c,kk,clamp(f,0.,1.));float mx=max(c.r,max(c.g,c.b));if(mx>.88)c*=(.88+(1.-exp((.88-mx)*1.5))*.14)/mx;gl_FragColor=vec4(c,1.);}`;
    /* cetakan jalan: dibengkokkan. as = titik awal, bl = (arah, tikungan, 1), ti = (y0, m0, y1, m1) */
    this.p1 = D3.prog(`attribute vec3 p;attribute vec2 u;attribute vec3 n;attribute vec3 w;attribute vec2 m;uniform mat4 vp;uniform vec3 as;uniform vec2 bl;uniform vec4 ti,lu;varying vec3 P,N,Wn;varying vec2 U,M,L;varying float Y;
void main(){float s=-p.z,k=bl.y,a=k*s,lx=k*s*s*.5*(1.-a*a/12.)+0.,lz=s*(1.-a*a/6.),h=bl.x,q=h+a,ch=cos(h),sh=sin(h),c=cos(q),d=sin(q);float v=s/${PJG}.,v2=v*v,v3=v2*v;float y=(2.*v3-3.*v2+1.)*ti.x+(v3-2.*v2+v)*${PJG}.*ti.y+(-2.*v3+3.*v2)*ti.z+(v3-v2)*${PJG}.*ti.w;
P=as+vec3(lz*sh+lx*ch+p.x*c,y+p.y,-lz*ch+lx*sh+p.x*d);N=vec3(n.x*c-n.z*d,n.y,n.x*d+n.z*c);U=u;Wn=w;M=m;Y=p.y;L=lu.xy+vec2((p.x+64.)/128.,v)*lu.zw;gl_Position=vp*vec4(P,1.);}`, FR);
    /* benda bergerak: matriks model biasa */
    this.p2 = D3.prog(`attribute vec3 p;attribute vec2 u;attribute vec3 n;attribute vec3 w;attribute vec2 m;uniform mat4 vp,mm;varying vec3 P,N,Wn;varying vec2 U,M,L;varying float Y;void main(){vec4 q=mm*vec4(p,1.);P=q.xyz;N=(mm*vec4(n,0.)).xyz;U=u;Wn=w;M=m;Y=9.;L=vec2(0.);gl_Position=vp*q;}`, FR);
    this.pL = D3.prog(`attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,.99999,1.);}`, `precision highp float;varying vec2 q;uniform sampler2D tx;uniform vec3 kn,at,dp,kab,zen,sun,cH;uniform vec2 sk;uniform float mlm;
void main(){vec3 v=normalize(dp+kn*q.x*sk.x+at*q.y*sk.y);float a=atan(v.x,-v.z)/6.2831853+.5,b=v.y/length(v.xz);vec3 c=mix(kab,zen,smoothstep(.0,1.1,b+.02));vec4 t=texture2D(tx,vec2(a*2.,clamp(1.-(b+.06)/.62,.004,.996)));c=mix(c,t.rgb/max(t.a,.004),t.a*(1.-smoothstep(.5,.56,b)));float s=max(dot(v,sun),0.);c+=cH*(pow(s,420.)*1.6*(1.-mlm)+pow(s,14.)*.2);gl_FragColor=vec4(c,1.);}`);
    const gl = D3.gl; this.bL = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bL); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    this.tek.putih = D3.tekstur((() => { const q = mkCanvas(4, 4), c = q.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); return q; })(), { ulang: true });
  },
  /* unggah jaring ke kartu grafis: satu tumpukan titik, dibagi per bahan */
  unggah(jr) { const gl = D3.gl, L = []; let n = 0, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const k in jr.m) n += jr.m[k].length; const d = new Float32Array(n); let p = 0; for (const k in jr.m) { const a = jr.m[k]; if (!a.length) continue; d.set(a, p); L.push({ k, i: p / 13, n: a.length / 13 }); for (let i = 0; i < a.length; i += 13) for (let j = 0; j < 3; j++) { const v = a[i + j]; if (v < B[j]) B[j] = v; if (v > B[j + 3]) B[j + 3] = v; } p += a.length; } const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, L, B, n: n / 13 }; },
  buang(q) { if (q && q.b) D3.gl.deleteBuffer(q.b); },
  /* benda bergerak: dibuat sekali, dipakai semua level */
  benda(n, fn) { let q = this.jar[n]; if (!q) { const J = new JarK(); fn(J); q = this.jar[n] = this.unggah(J); } return q; },
  /* gambar 2D (kucing, orang, lubang) menjadi tekstur; dibuat sekali per gambar */
  sprPeta(s) { let t = this._tp.get(s); if (!t) this._tp.set(s, t = D3.peta(s.cv, Math.max(8, Math.round(s.w / 3.6)), Math.max(8, Math.round(s.h / 3.6)))); return t; },
  sprTek(s) { let t = this._ts.get(s); if (!t) this._ts.set(s, t = D3.tekstur(s.cv, {})); return t; },

  /* ---------- jalan ---------- */
  /* posisi dunia dari jarak tempuh z, sisi x, tinggi y */
  di(z, x = 0, y = 0) {
    const L = R.jl.C, i = clamp(Math.floor(z / PJG), 0, L.length - 1), c = L[i], s = z - i * PJG, a = c.k * s, lx = c.k * s * s * .5 * (1 - a * a / 12), lz = s * (1 - a * a / 6), q = c.h + a, ch = C(c.h), sh = S(c.h);
    return [c.x + lz * sh + lx * ch + x * C(q), this.tg(c, s) + y, c.z - lz * ch + lx * sh + x * S(q)];
  },
  tg(c, s) { const v = s / PJG, a = v * v, b = a * v; return (2 * b - 3 * a + 1) * c.y0 + (b - 2 * a + v) * PJG * c.m0 + (3 * a - 2 * b) * c.y1 + (b - a) * PJG * c.m1; },
  arah(z) { const L = R.jl.C, i = clamp(Math.floor(z / PJG), 0, L.length - 1); return L[i].h + L[i].k * (z - i * PJG); },
  lereng(z) { return (tinggi(z + 1) - tinggi(z - 1)) / 2; },
  /* matriks benda di jalan; ry = putaran tambahan, rx = angguk, rz = guling */
  mat(z, x, y = 0, ry = 0, rx = 0, rz = 0, sk = 1) {
    const p = this.di(z, x, y), k = D3.cam; let m = M4.kali(M4.geser(p[0] - k.x, p[1] - k.y, p[2] - k.z), M4.kali(M4.ry(-this.arah(z) - ry), M4.rx(Math.atan(this.lereng(z)) + rx))); if (rz) m = M4.kali(m, M4.rz(rz)); if (sk !== 1) m = M4.kali(m, Array.isArray(sk) ? [sk[0], 0, 0, 0, 0, sk[1], 0, 0, 0, 0, sk[2], 0, 0, 0, 0, 1] : [sk, 0, 0, 0, 0, sk, 0, 0, 0, 0, sk, 0, 0, 0, 0, 1]); return m;
  },

  /* ---------- kamera ---------- */
  aturCam() {
    const r = R, k = D3.cam, f = r.film; let q = f && f.cam ? f.cam(f) : null; const nr = this.cn ||= { h: 0, r: 0, f: 1.02, y: 0, x: 0 };
    if (!q) {
      const zc = r.pos - KZ, cy = 2.75 + r.y * .3, a = this.di(zc, r.x * .84, 0), b = this.di(r.pos + 11, r.x * .66, 1.15 + r.y * .2), yy = Math.max(a[1] + cy, tinggi(r.pos - 2) + cy - .3);
      nr.f = damp(nr.f, 1.0 + (r.turbo > 0 ? .16 : 0) + (r.v / r.q.v - 1) * .05, 5, 1 / 60); nr.r = damp(nr.r, -r.vx * .0045 - belok(r.pos) * .45, 5, 1 / 60); q = camKe(a[0], yy, a[2], b[0], b[1], b[2], nr.f); q.roll = nr.r;
      if (r.phase === 'intro' && !r.tanpaIntro) { const u = smooth(r.pt / 2.6), p = this.di(r.pos + lerp(24, -KZ, u), lerp(-3.4, 0, u), lerp(1.1, cy, u)), t = this.di(r.pos + lerp(4, 11, u), 0, 1.15); if (u < 1) q = camKe(p[0], p[1], p[2], t[0], t[1], t[2], lerp(.8, 1, u)); }
    }
    const g = r.shake * .0035; if (g > .001) { q.x += rand(-g, g); q.y += rand(-g, g); q.yaw += rand(-g, g) * .16; q.roll += rand(-g, g) * .2; }
    Object.assign(k, q); D3.jauh = 460; D3.dekat = .22; D3.aturCam(); D3.jauh = D3.dekat = undefined; this.fk = H / 2 / Math.tan(k.fov / 2);
    let v = M4.kali(M4.rx(-k.pitch), M4.ry(k.yaw)); if (k.roll) v = M4.kali(M4.rz(k.roll), v); this.vp = M4.kali(D3.pj, v);
  },
  /* titik jalan ke layar: [x, y, piksel per meter] */
  layar(x, rel, y = 0) { const f = R.film && R.film.cam, z = R.pos + (f ? rel : Math.max(rel, -KZ + 1.6)), p = this.di(z, x, y), q = D3.layar(p[0], p[1], p[2]); return [q[0], q[1], this.fk / Math.max(.6, Math.abs(q[2])), q[2]]; },

  /* ---------- gambar ---------- */
  _umum(p, al) {
    const gl = D3.gl, u = p.u, q = CUACA[this.li], r = R, k = D3.cam; gl.useProgram(p.p); gl.uniformMatrix4fv(u.vp, false, this.vp); const kl = this.kilatT || 0, ln = Math.hypot(...q.sun); gl.uniform3f(u.sun, q.sun[0] / ln, q.sun[1] / ln, q.sun[2] / ln); gl.uniform3f(u.cH, q.cHari[0] + kl, q.cHari[1] + kl, q.cHari[2] + kl * 1.2); gl.uniform3f(u.cL, q.cLangit[0] + kl * .5, q.cLangit[1] + kl * .5, q.cLangit[2] + kl * .6); gl.uniform3fv(u.cT, q.cTanah); gl.uniform3fv(u.kab, q.kabut); gl.uniform3fv(u.zen, q.zen);
    gl.uniform1f(u.pek, q.pekat); gl.uniform1f(u.mlm, q.malam); gl.uniform1f(u.wkt, this.t); gl.uniform1f(u.al, al); gl.uniform1i(u.tx, 0); gl.uniform1i(u.lm, 1); const a = this.di(r.pos, r.x, .75 + r.y), b = this.di(r.pos + 8, r.x, .55), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); gl.uniform3f(u.ps, a[0] - k.x, a[1] - k.y, a[2] - k.z); gl.uniform3f(u.mj, (b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l); gl.uniform4f(u.sr, q.malam > .5 ? .95 : 0, 0, 0, 0);
    const kp = this._kp ||= new Float32Array(12), kc = this._kc ||= new Float32Array(9); kp.fill(0); kc.fill(0); D3.kilat.slice(-3).forEach((k2, i) => { kp.set([k2.x - k.x, k2.y - k.y, k2.z - k.z, k2.i], i * 4); kc.set(k2.c, i * 3); }); gl.uniform4fv(u.kp, kp); gl.uniform3fv(u.kc, kc); for (const n of ['p', 'u', 'n', 'w', 'm']) gl.enableVertexAttribArray(p.a[n]);
  },
  _titik(p, b) { const gl = D3.gl, a = p.a; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(a.p, 3, gl.FLOAT, false, 52, 0); gl.vertexAttribPointer(a.u, 2, gl.FLOAT, false, 52, 12); gl.vertexAttribPointer(a.n, 3, gl.FLOAT, false, 52, 20); gl.vertexAttribPointer(a.w, 3, gl.FLOAT, false, 52, 32); gl.vertexAttribPointer(a.m, 2, gl.FLOAT, false, 52, 44); },
  _bagian(q) { const gl = D3.gl; for (const s of q.L) { const t = this.tek[s.k] || this.tek.putih; if (t !== this._tk) { gl.bindTexture(gl.TEXTURE_2D, t); this._tk = t; } const dua = s.k === 'daun' || s.k === 'pagar'; if (dua) gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, s.i, s.n); if (dua) gl.enable(gl.CULL_FACE); } },
  gambar(o) {
    if (!D3.hidup || this.li < 0) return; const gl = D3.gl, r = R, q = CUACA[this.li], k = KUAL > 2 ? .6 : KUAL > 1 ? .78 : 1, w = Math.min(cv.width, Math.max(640, Math.round(cv.width * k))), h = Math.round(w * cv.height / cv.width), cm = D3.cam; if (D3.cv.width !== w || D3.cv.height !== h) { D3.cv.width = w; D3.cv.height = h; } this.kilatT = Math.max(0, (this.kilatT || 0) - .05);
    const sKab = D3.kabut, sWar = D3.warna, sPek = D3.pekat; D3.kabut = q.kabut.map((v, i) => v / q.org[i]); D3.warna = q.org; D3.pekat = q.pekat * 2.4;
    gl.viewport(0, 0, w, h); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0); this._tk = null;
    /* potongan kota dari dekat ke jauh supaya yang tertutup tidak dihitung dua kali */
    const n = r.film && r.film.z != null ? 8 : [8, 7, 6, 5][KUAL], z0 = r.film && r.film.z != null ? r.film.z : r.pos - KZ, i0 = Math.max(0, Math.floor((z0 - (r.film ? 60 : 8)) / PJG)), P = this.p1; this._umum(P, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tek.lm); gl.activeTexture(gl.TEXTURE0); this.jml = 0;
    for (let i = i0; i < Math.min(r.jl.C.length, i0 + n + (r.film ? 1 : 0)); i++) {
      const c = r.jl.C[i], T = this.pot[c.v]; if (!T || !this._tampak(c, T.B)) continue; this.jml += T.n; gl.uniform3f(P.u.as, c.x - cm.x, -cm.y, c.z - cm.z); gl.uniform2f(P.u.bl, c.h, c.k); gl.uniform4f(P.u.ti, c.y0, c.m0, c.y1, c.m1); gl.uniform4f(P.u.lu, (c.v % 4) / 4, Math.floor(c.v / 4) / 4, 1 / 4, 1 / 4); this._titik(P, T.b); this._bagian(T);
    }
    /* kendaraan dan rintangan */
    const Q = this.p2; this._umum(Q, 0); for (const [j, m] of o.benda) { if (!j) continue; gl.uniformMatrix4fv(Q.u.mm, false, m); this._titik(Q, j.b); this._bagian(j); this.jml += j.n; } for (const a of ['p', 'u', 'n', 'w', 'm']) gl.disableVertexAttribArray(Q.a[a]);
    /* langit digambar terakhir di belakang semuanya */
    { const p = this.pL, u = p.u, t = Math.tan(cm.fov / 2); gl.useProgram(p.p); gl.disable(gl.CULL_FACE); gl.bindTexture(gl.TEXTURE_2D, this.tek.langit); gl.uniform1i(u.tx, 0); const cr = C(cm.roll || 0), sr = S(cm.roll || 0), kn = D3.kn, at = D3.at; gl.uniform3f(u.kn, kn[0] * cr + at[0] * -sr, at[1] * -sr, kn[2] * cr + at[2] * -sr); gl.uniform3f(u.at, at[0] * cr + kn[0] * sr, at[1] * cr, at[2] * cr + kn[2] * sr); gl.uniform3fv(u.dp, D3.dp); gl.uniform2f(u.sk, t * W / H, t); gl.uniform3fv(u.kab, q.kabut); gl.uniform3f(u.zen, q.zen[0] + this.kilatT * .5, q.zen[1] + this.kilatT * .5, q.zen[2] + this.kilatT * .6); const ln = Math.hypot(...q.sun); gl.uniform3f(u.sun, q.sun[0] / ln, q.sun[1] / ln, q.sun[2] / ln); gl.uniform3fv(u.cH, q.cHari); gl.uniform1f(u.mlm, q.malam); gl.bindBuffer(gl.ARRAY_BUFFER, this.bL); gl.enableVertexAttribArray(p.a.p); gl.vertexAttribPointer(p.a.p, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disableVertexAttribArray(p.a.p); }
    /* papan iklan, bayangan, orang, dan partikel */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); D3.n = 0; const L = [], A = D3.tek.atlas, isi = (t, bts, tulis, fn, rl) => { const a = D3.n; fn(D3); if (D3.n > a) L.push([t, a, D3.n - a, bts, tulis, rl]); }; o.kertas(D3, isi, A); D3._kertas(L); D3.kabut = sKab; D3.warna = sWar; D3.pekat = sPek;
  },
  /* potongan jalan di luar pandangan dilewati */
  _tampak(c, B) { const m = this.vp, cm = D3.cam; let a = 0, b = 0, d = 0; const n = 12; for (let i = 0; i < n; i++) { const s = [0, .5, 1][i % 3] * PJG, x = i % 6 < 3 ? B[0] : B[3], y = i < 6 ? B[1] : B[4], q = c.k * s, lx = c.k * s * s * .5, h = c.h + q, X = c.x + s * S(c.h) + lx * C(c.h) + x * C(h) - cm.x, Y = this.tg(c, s) + y - cm.y, Z = c.z - s * C(c.h) + lx * S(c.h) + x * S(h) - cm.z, w = m[3] * X + m[7] * Y + m[11] * Z + m[15], v = m[0] * X + m[4] * Y + m[8] * Z + m[12]; if (v < -w) a++; if (v > w) b++; if (w < .1) d++; } return a < n && b < n && d < n; },
  /* segi empat datar mengikuti permukaan jalan */
  datar(k, z, x, w, p, uv, r, g, b, a, o = {}) { const c = this.di(z, x, o.y || .035), h = this.arah(z) + (o.ry || 0), s = this.lereng(z), cx = C(h), sx = S(h), d = this.jr(c); k.kertas(c[0], c[1], c[2], cx * w, 0, sx * w, sx * p, s * p, -cx * p, uv, r, g, b, a, o.add || 0, o.add ? 0 : k.fogDi(d)); },
  jr(p) { const c = D3.cam; return Math.hypot(p[0] - c.x, p[1] - c.y, p[2] - c.z); },
  /* pita di atas jalan dari jarak a sampai b, setengah lebar w */
  pita(k, x, w, a, b, uv, r, g, bl, al, o = {}) { const n = Math.max(1, Math.ceil((b - a) / 4)), L = (b - a) / n / 2; for (let i = 0; i < n; i++) this.datar(k, a + L * (i * 2 + 1), typeof x === 'function' ? x(i / n) : x, w, L * 1.01, uv, r, g, bl, al * (o.pudar ? Math.min(1, (n - i) / 3) : 1), { y: o.y || .04, add: o.add }); },
  /* papan berdiri yang menghadap kamera */
  papan(k, p, w, h, uv, a = 1, o = {}) { const t = o.polos ? [1, 1, 1] : k.warna, f = o.polos ? 0 : k.fogDi(this.jr(p)), c = C(o.r || 0), s = S(o.r || 0), n = k.kn, v = k.at, m = o.balik ? -1 : 1; k.kertas(p[0], p[1], p[2], (n[0] * c + v[0] * s * .0) * w * m, s * w, n[2] * c * w * m, -n[0] * s * h, c * h, -n[2] * s * h, uv, t[0] * (o.c ? o.c[0] : 1), t[1] * (o.c ? o.c[1] : 1), t[2] * (o.c ? o.c[2] : 1), a, o.add || 0, f); }
};

/* susun jalan: tikungan dan tanjakan per potongan, ditambah angka per segmen untuk logika lama */
function buatJalan(q) {
  const g = rng(q.benih), n = Math.ceil(q.jarak / PJG) + 14, L = [], K = [], Y = [], T = []; let y = 0; const hs = [0, 0]; for (let i = 2; i <= n + 1; i++) { if (i > 2 && g() < .72) y = clamp(y + (g() - .5) * 2 * q.bukit, -10, 12); hs.push(y); }
  while (T.length < n) { if (T.length < 2) { T.push(0); continue; } const lr = 1 + Math.floor(g() * 2), bl = 2 + Math.floor(g() * 3), s = (g() < .5 ? -1 : 1) * (.0024 + g() * .0036); for (let i = 0; i < lr; i++) T.push(0); T.push(s * .5); for (let i = 0; i < bl; i++) T.push(s); T.push(s * .5); }
  let x = 0, z = 0, h = 0; for (let i = 0; i < n; i++) { const m = j => j < 1 ? 0 : (hs[Math.min(n, j + 1)] - hs[j - 1]) / (2 * PJG), c = { k: T[i], x, z, h, y0: hs[i], y1: hs[i + 1], m0: m(i), m1: m(i + 1), v: 0, acak: Math.floor(g() * 1e6) }; L.push(c); const s = PJG, a = c.k * s, lx = c.k * s * s * .5 * (1 - a * a / 12), lz = s * (1 - a * a / 6); x += lz * S(h) + lx * C(h); z += -lz * C(h) + lx * S(h); h += a; }
  const J = { C: L, K, Y, n: n * 16 }; for (let i = 0; i < n * 16; i++) { K.push(L[i >> 4].k * SG * SG); Y.push(Kota.tg(L[i >> 4], (i & 15) * SG)); } return J;
}
