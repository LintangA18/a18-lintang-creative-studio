# A18 Lin-Tang Creative Studio

Dashboard kreatif & otomasi konten multi-platform (**Instagram, YouTube, Facebook, TikTok**) beserta *server backend webhook* untuk **PT. Mitra Multiguna Jabodetabek** (*Merintis • Berkembang • Maju*).

## Isi Proyek

- `A18_Lin_Tang_Creative_Studio_Dashboard_&_Instagram_Agent_Skill.html`: Aplikasi dashboard antarmuka web (satu file) lengkap dengan *CEO Check*, *Weekly Schedule*, *Multi-Platform & Skill*, *Kalkulator Cicilan & Lead Jabodetabek*, dan *Auto-DM Simulator*.
- `a18_lintang_auto_backend.js`: Server *backend* Node.js + Express untuk menerima *webhook auto-upload* multi-platform dan *webhook* komentar/Auto-DM ke *WhatsApp Center*.
- `package.json`: Daftar dependensi dan skrip *start* *backend*.
- `.env.example`: Contoh variabel lingkungan untuk kredensial API dan pengaturan *webhook*.
- `.github/workflows/deploy.yml`: *Workflow* otomatis untuk memublikasikan dashboard ke **GitHub Pages**.
- `panduan_pemasangan_a18_lintang.md`: Panduan lengkap menjalankan aplikasi secara lokal maupun di *hosting*.

## Langkah Cepat di GitHub

1. Unggah seluruh berkas proyek ke repositori GitHub Anda.
2. Buka **Settings → Pages** pada repositori, lalu pilih **Source: GitHub Actions**.
3. Tunggu *workflow* `Deploy A18 Lin-Tang Dashboard to GitHub Pages` selesai agar tautan GitHub Pages aktif.
