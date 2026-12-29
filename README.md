# Kokop-nyong Man

Game tembak-tembakan komedi 2D bergaya komik Indonesia. Pilih satu dari sembilan jagoan, lalu hentikan Kokop-nyong Man di kantor, perkotaan, dan warung makan.

HTML5 Canvas dan JavaScript murni: tanpa instalasi, tanpa proses build. Bisa dimainkan di komputer, HP, dan tablet.

## Menjalankan

Buka `index.html` di browser.

## Menayangkan di GitHub Pages

1. Buat repositori baru di GitHub.
2. Pilih **Add file > Upload files**, lalu seret semua isi folder ini. `index.html` harus berada di halaman depan repositori, sejajar dengan semua berkas `.js`.
3. Klik **Commit changes**.
4. Buka **Settings > Pages**. Pada **Source** pilih **Deploy from a branch**, pilih branch **main** dan folder **/ (root)**, lalu **Save**.
5. Tunggu beberapa menit. Alamat game muncul di halaman yang sama, biasanya `https://NAMA-AKUN.github.io/NAMA-REPO/`.

## Kontrol

| Komputer | HP / tablet | Fungsi |
|---|---|---|
| Mouse | Sentuh sasaran | Bidik dan tembak (tahan untuk terus menembak) |
| A / D atau panah | Tombol panah | Geser |
| Spasi | GULING | Berguling, kebal sesaat |
| R atau klik kanan | ISI | Isi ulang |
| Esc | II | Jeda |
| M | Menu jeda | Suara nyala / mati |

## Layar penuh di HP

- **Android (Chrome):** otomatis layar penuh begitu layar disentuh. Bisa juga dipasang lewat menu browser > **Tambahkan ke layar utama**.
- **iPhone:** Safari tidak menyediakan layar penuh untuk halaman web. Ketuk **Bagikan > Tambah ke Layar Utama**, lalu buka game dari ikonnya.

## Papan skor

Tab **PEMAIN** berisi semua orang yang sudah main, tab **JAGOAN** berisi sembilan karakter. Urutannya: jumlah basmi, lalu skor tertinggi.

Supaya skor semua pemain tergabung, tempel URL aplikasi web Google Apps Script ke `SERVER_SKOR` di `skor.js`. Selama kosong, skor hanya tersimpan di browser masing-masing pemain.

## Mengubah isi game

Semua pengaturan ada di `config.js`: nama dan tampilan hero, senjata, serta tingkat kesulitan tiap level. Gambar hero diunggah sejajar dengan `index.html`, lalu tulis misalnya `foto: 'hendra.png'`.

## Susunan berkas

| Berkas | Isi |
|---|---|
| `index.html` | Halaman utama |
| `config.js` | Pengaturan game |
| `core.js` | Alat gambar dan font |
| `rig.js` | Karakter dan animasi |
| `scenes.js` | Latar tiap level |
| `audio.js` | Musik dan efek suara |
| `game.js` | Aturan permainan |
| `main.js` | Menu, komik, dan kontrol |
| `skor.js` | Nama pemain dan papan skor online |
| `manifest.json`, `*.png` | Ikon dan pengaturan saat dipasang di HP |

Di luar Windows, font Anton dan Barlow Semi Condensed dimuat dari Google Fonts. Tanpa internet, game tetap berjalan dengan font bawaan perangkat.