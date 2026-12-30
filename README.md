# Kokop-nyong Man

Dua game komedi bergaya komik Indonesia dengan sembilan jagoan:

- **Tembak-tembakan:** sudut pandang orang pertama. Jelajahi Kantor Dessnaram (62 x 40 meter, 13 ruang), ambil kopi dan gorengan untuk stamina, lalu buru Kokop-nyong Man sebelum terlalu banyak orang dikokop.
- **Balapan:** kejar mobil Kokop-nyong Man di jalan kota, jalan kampung, dan jalan malam. Hindari halangan, jurus Cium Manjah, dan Monster Bibir, lalu tembak mobilnya sampai mogok.

HTML5 Canvas, WebGL, dan JavaScript murni: tanpa instalasi, tanpa proses build. Bisa dimainkan di komputer, HP, dan tablet.

## Menjalankan

Buka `index.html` di browser.

## Menayangkan di GitHub Pages

1. Buat repositori baru di GitHub.
2. Pilih **Add file > Upload files**, lalu seret semua isi folder ini. `index.html` harus berada di halaman depan repositori, sejajar dengan semua berkas `.js`.
3. Klik **Commit changes**.
4. Buka **Settings > Pages**. Pada **Source** pilih **Deploy from a branch**, pilih branch **main** dan folder **/ (root)**, lalu **Save**.
5. Tunggu beberapa menit. Alamat game muncul di halaman yang sama, biasanya `https://NAMA-AKUN.github.io/NAMA-REPO/`.

## Kontrol tembak-tembakan

| Komputer | HP / tablet | Fungsi |
|---|---|---|
| W A S D | Jempol kiri | Jalan |
| Shift (tahan) | Dorong jempol kiri sampai penuh | Lari, memakai stamina |
| Mouse | Geser jempol kanan | Melihat dan membidik |
| Klik (tahan) | TEMBAK (tahan, boleh sambil digeser) | Menembak; tidak pernah menembak sendiri |
| Spasi | - | Loncat menghindar, kebal sesaat |
| R atau klik kanan | ISI | Isi ulang |
| Esc | II | Jeda, kepekaan bidikan, suara bicara; di HP juga ukuran tombol, bantu bidik, panah jalan, dan grafik |

Menang: habiskan darah Kokop-nyong Man. Kalah: nyawa habis, atau 9 kali terjadi kokop; adegan jagoan dikokop diputar dulu sebelum papan hasil. Monster Nazrul suka berdiri menghalangi tembakan: tembak sampai pusing, atau tunggu dia pergi minta gorengan (dan ditolak). Barang yang bersinar menambah stamina: kopi (lari kencang), gorengan (tambah nyawa), keripik, donat, teh botol (tembak kencang), dan masker (menahan satu serangan). Tabung APAR dan galon bisa ditembak sampai meledak.

**Makin lama makin sulit:** level naik tiap 32 detik (1 sampai 10). Kokop-nyong Man makin cepat, jurusnya makin sering, dan cemilan makin langka. Setiap menang, ronde berikutnya mulai lebih berat; kalah dua kali beruntun menurunkannya lagi.

**Salah sasaran:** orang kantor yang tertembak terjatuh, lalu bangun dan mengomel. Skor berkurang 100. Omelannya bisa diubah di `OMELAN` (`fps.js`); kalimat baru hanya tampil sebagai tulisan sampai direkam.

**Di HP:** ikuti panah kuning di lantai untuk menemukan Kokop-nyong Man. Bila permainan terasa berat, kualitas gambar turun sendiri; bisa juga memilih GRAFIK: HEMAT di menu jeda.

**Jurus Monyong Basah:** dia berkumur lalu menyemprot. Kena semprot membuat basah dan licin (jalan pelan). Lari menyamping, berlindung, melompat (Spasi di komputer), atau tembak mukanya saat berkumur sampai tersedak.

## Suara bicara

Narasi, nama jurus, dan celetukan memakai rekaman berbahasa Indonesia di `suara.js`, jadi terdengar sama di semua perangkat. Rekaman dibuat dengan [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) dari Supertone Inc. (kode berlisensi MIT, model berlisensi OpenRAIL-M). Suaranya buatan komputer, bukan tiruan suara para jagoan.

Rekaman dicari dari teks kalimatnya. Bila kalimat atau nama jagoan diubah, kalimat itu hanya tampil sebagai tulisan.

## Jagoan dan kantor

Setiap jagoan punya adegan perkenalan sendiri di layar pilih (`aksi.js`). Delapan jagoan yang tidak dipilih bekerja di kantor bersama karyawati acak. Potret kartun mereka dipasang di dinding sebagai Karyawan Terbaik dan Karyawan Terburuk; tulisannya bisa diubah di `PIAGAM`, bagian atas `rekan.js`. Ucapan perkenalan bisa diganti di `sapa` (`aksi.js`). 

**Foto asli.** Dinding kantor sesekali menampilkan foto wajah asli para jagoan dari `foto.js`. Setelah diunggah ke GitHub Pages, foto itu bisa dilihat siapa saja, jadi minta izin orangnya dulu. Untuk mematikannya, hapus `foto.js` dan barisnya di `index.html`; semua bingkai otomatis memakai gambar kartun.

## Kontrol balapan

| Komputer | HP / tablet | Fungsi |
|---|---|---|
| A / D atau panah | Tombol panah | Belok (gas otomatis) |
| Klik mobilnya, atau tahan F | TEMBAK (tahan) | Menembak |
| Spasi | LOMPAT | Melompati lubang, hewan kecil, dan ranjau bibir |
| S atau panah bawah | - | Rem |

Di HP, tembakan otomatis mati sejak awal dan bisa dinyalakan lewat menu jeda.

Di komputer, isi kotak ? langsung keluar begitu ditabrak. Di HP, alatnya disimpan (paling banyak tiga) dan ditembakkan lewat tombol besar yang muncul di kanan. Isinya: rudal sendal, rudal tiga, bom oli, bom sambal, mesin bakso, petir kutukan, serta nyawa, masker, sambal, dan turbo.

## Layar penuh di HP

- **Android (Chrome):** otomatis layar penuh saat menu pertama kali disentuh. Chrome selalu menampilkan pemberitahuan singkat setiap kali masuk layar penuh; ini tidak bisa dimatikan dari dalam game. Supaya tidak muncul, pasang game lewat tombol **PASANG GAME** di menu (bila tersedia) atau menu browser > **Tambahkan ke layar utama**, lalu buka dari ikonnya.
- **iPhone:** Safari tidak menyediakan layar penuh untuk halaman web. Ketuk **Bagikan > Tambah ke Layar Utama**, lalu buka game dari ikonnya.

## Papan skor

Papan skor berisi peringkat sembilan jagoan, gabungan dari semua orang yang memainkannya. Urutannya: jumlah basmi, lalu skor tertinggi. Kemenangan di kedua game dihitung bersama. Tidak ada nama pemain.

Supaya skor semua pemain tergabung, tempel URL aplikasi web Google Apps Script ke `SERVER_SKOR` di `skor.js`. Selama kosong, skor hanya tersimpan di browser masing-masing pemain.

## Mengubah isi game

Semua pengaturan ada di `config.js`: nama dan tampilan hero, senjata, serta warga. Kesulitan tembak-tembakan ada di bagian atas `fps.js` (`ATUR`; `naik` = detik per level). Kesulitan balapan ada di bagian atas `balap.js`. Gambar hero diunggah sejajar dengan `index.html`, lalu tulis misalnya `foto: 'hendra.png'`.

## Susunan berkas

| Berkas | Isi |
|---|---|
| `index.html` | Halaman utama |
| `config.js` | Pengaturan game |
| `core.js` | Alat gambar dan font |
| `rig.js` | Karakter dan animasi |
| `scenes.js` | Latar menu dan komik balapan |
| `audio.js` | Musik dan efek suara |
| `ucap.js` | Pemutar suara bicara |
| `suara.js` | Rekaman suara bahasa Indonesia |
| `wajah.js` | Wajah, rambut, dan topi sembilan jagoan |
| `aksi.js` | Adegan perkenalan tiap jagoan |
| `punggung.js` | Gambar jagoan tampak belakang untuk poster menu |
| `latar.js`, `kartu.js` | Poster bergerak pada pilihan game |
| `rekan.js` | Rekan kantor dan potret dinding |
| `sayap.js` | Ruang server, galeri, karaoke, lobi, gudang, taman, dan foto galeri |
| `foto.js` | Foto asli para jagoan (boleh dihapus) |
| `mesin3d.js` | Mesin gambar 3D, tokoh, dan ledakan |
| `kantor.js` | Denah dan isi kantor |
| `senjata.js` | Sembilan senjata 3D |
| `fps.js` | Aturan tembak-tembakan |
| `film.js` | Cerita beranimasi |
| `game.js` | Efek dan alat gambar bersama |
| `main.js` | Menu, hasil, dan kontrol |
| `skor.js` | Papan skor jagoan online |
| `balap.js` | Mode balapan |
| `alat.js` | Rudal, bom, ledakan, bayangan, dan rintangan tambahan |
| `jurus.js` | Jurus Monster Bibir, cahaya tembakan, dan tombol sentuh |
| `kendaraan.js` | Gambar kendaraan dan halangan |
| `manifest.json`, `*.png` | Ikon dan pengaturan saat dipasang di HP |

Di luar Windows, font Anton dan Barlow Semi Condensed dimuat dari Google Fonts. Tanpa internet, game tetap berjalan dengan font bawaan perangkat.
