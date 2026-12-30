# Coding Minang — Status Dashboard

Paket lengkap **Status Dashboard** untuk [`https://www.gadgetkinipadang.web.id/`](https://www.gadgetkinipadang.web.id/) (Coding Minang — Arsitektur Kode Ranah Minangkabau), mengadopsi tata letak **Google Security Products Status Dashboard** dengan identitas visual Marawa/Songket & fitur 3 bahasa (`Minang` / `Indonesia` / `English`).

## Isi File

| File | Fungsi |
| :--- | :--- |
| `index.html` | Halaman Status Dashboard lengkap (logo gonjong, tab matriks, kartu modul + uptime 45 hari, modal riwayat insiden, modal JSON, modal kontak, tombol *Uji Koneksi Live*). Bisa langsung dibuka via `file://` karena sudah berisi *fallback data*. |
| `status.json` | Data katalog 8 layanan Coding Minang & matriks 4 layer (`frontend`, `engine`, `api`, `cdn`). |
| `status.schema.json` | JSON Schema (Draft 2020-12) untuk memvalidasi `status.json`. |
| `incidents.json` | Daftar insiden aktif, pemeliharaan, dan riwayat gangguan dalam 3 bahasa (`min`/`id`/`en`). |
| `incidents.schema.json` | JSON Schema (Draft 2020-12) untuk memvalidasi `incidents.json`. |
| `feed.atom` | Feed Atom/RSS untuk pemantauan otomatis riwayat insiden. |
| `health-check.mjs` | Script Node.js tanpa *dependency* untuk memeriksa ketersediaan live endpoint dan memperbarui `status.json`. |
| `.github/workflows/status-check.yml` | Workflow GitHub Actions opsional untuk menjalankan `health-check.mjs --write` otomatis tiap 15 menit. |

## Cara Menjalankan Lokal

1. **Langsung buka:** klik dua kali `index.html` di browser.
2. **Atau via server lokal** (agar membaca `status.json` & `incidents.json` secara langsung):
   ```bash
   npx serve .
   ```
   atau dengan Python:
   ```bash
   python -m http.server 8080
   ```
3. **Jalankan health check (opsional):**
   ```bash
   node health-check.mjs
   node health-check.mjs --write
   ```

## Cara Deploy

- **Subfolder portal utama:** unggah semua file ke folder `/status/` di hosting Anda sehingga dapat diakses di `https://www.gadgetkinipadang.web.id/status/`.
- **Subdomain khusus (mis. `status.gadgetkinipadang.web.id`):** deploy folder ini ke **GitHub Pages**, **Cloudflare Pages**, atau **Vercel**, lalu arahkan DNS `CNAME` subdomain ke sana.

## Catatan Kustomisasi

- Ganti email & link GitHub Issues placeholder di modal `#supportDialog` pada `index.html` dengan kanal kontak Anda.
- Untuk mengumumkan gangguan/maintenance baru, tambahkan objek baru pada `incidents.json` (gunakan `"state": "active"` agar muncul otomatis di kartu banner atas) dan tambahkan `<entry>` pada `feed.atom`.
- Warna, font (`Playfair Display`, `Poppins`, `Fira Code`), dan `localStorage` key (`coding_minang_lang`, `coding_minang_gemini_key`) sudah diselaraskan dengan halaman utama `gadgetkinipadang.web.id`.
