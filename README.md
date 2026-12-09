# DormFlow — Manajemen Mess dan Kamar

Aplikasi web untuk mengelola mess, kamar, dan data karyawan/magang PT Four Best Synergy. Repositori ini adalah **aplikasi yang berjalan saat ini**; pengembangan menjadi sistem manajemen asrama yang lebih lengkap masih berupa **usulan** dan belum disetujui.

> **Status dokumentasi:** 9 Desember 2026. Dokumen di `docs/` memisahkan **Kondisi saat ini (terverifikasi)**, **Usulan**, dan **Perlu konfirmasi**. Jangan memperlakukan usulan sebagai keputusan perusahaan.

---

## Kondisi Saat Ini (Terverifikasi)

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js `15.5.29` (App Router, Turbopack saat dev) |
| UI | React `19.3.1`, Tailwind CSS `4.3.5`, komponen Radix/shadcn, lucide-react |
| Bahasa | TypeScript `5` |
| Basis data | Supabase PostgreSQL |
| ORM | Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, driver `postgres` `3.4.5` |
| Autentikasi | Supabase Auth (`@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.120.0`) |
| Validasi | Zod `4.6.7`, `nuqs` `2.10.3` |
| Tabel dan grafik | TanStack Table `8.21.3`, Recharts `3.11.3`, dnd-kit, ExcelJS `4.4.0` |
| Pola backend | Server Components + Server Actions; belum ada REST API terpisah |

**Data yang dikelola:** `profiles`, `mess`, `rooms`, `employes`.

**Yang belum ada:** kamar tidur, tempat tidur, riwayat penugasan, tanggal masuk/keluar, fasilitas, maintenance, impor dengan pratinjau, dan integrasi API karyawan.

**Rute utama:**

- `/sign-in`, `/sign-up`, `/getting_started`
- `/dashboard` — ringkasan metrik dan grafik
- `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/mess/[id]/rooms`, `/dashboard/mess/[id]/employe`
- `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/rooms/[id]/employe`
- `/dashboard/employe`, `/dashboard/analytics`

**Catatan keamanan:** RLS aktif di tabel, tetapi koneksi Drizzle memakai role `postgres` sehingga melewati RLS. Otorisasi harus dijalankan di lapisan aplikasi dan setiap query wajib dibatasi `user_id`. Detail: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Menjalankan Aplikasi

### Prasyarat

- Node.js 18.18 atau lebih baru
- Proyek Supabase
- Git

### Langkah

```bash
npm install
cp .env.example .env
```

Isi `.env` dengan kredensial proyek Supabase. **Jangan commit nilai kredensial.**

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
DATABASE_URL=...
```

Jalankan server pengembangan:

```bash
npm run dev
```

Aplikasi tersedia di `http://localhost:3000`.

### Perintah yang Tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan (Turbopack) |
| `npm run build` | Build produksi |
| `npm start` | Menjalankan hasil build |
| `npm run lint` | Pemeriksaan ESLint |
| `npm run db:indexes` | Menerapkan indeks basis data |
| `npm run db:seed` | Mengisi data awal (**menulis ke database**) |
| `npm run test:room-eligibility` | Verifikasi aturan kelayakan room |

**Peringatan migrasi:** `0000` dan `0001` membuat tabel `beds` yang tidak ada di database live. **Jangan memutar ulang migrasi lama.** Baseline baru harus dibuat dari skema live. Baca [`docs/DATABASE.md`](docs/DATABASE.md) sebelum menyentuh basis data.

---

## Struktur Repositori

```text
dormflow-management-system/
├── src/
│   ├── app/                 # App Router: auth, dashboard, API callback
│   ├── components/          # Komponen UI bersama
│   ├── db/                  # schema.ts, relations.ts, migrations, seed
│   ├── lib/                 # action, auth, validations, export, utils
│   ├── queries/             # Query baca per modul
│   ├── styles/              # Global styles
│   └── utils/               # Utilitas Supabase dan umum
├── scripts/                 # Skrip verifikasi
├── docs/                    # Dokumen produk, teknis, audit, rencana
├── drizzle.config.ts
├── next.config.ts
└── package.json
```

---

## Peta Dokumentasi

### Sumber kebenaran teknis

| Dokumen | Isi |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Kebutuhan produk, peran, aturan, edge case, MVP, acceptance |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arsitektur saat ini dan usulan, auth, state, hosting, keamanan |
| [`docs/DATABASE.md`](docs/DATABASE.md) | Skema aktual, ERD usulan, kapasitas, riwayat, migrasi, backup |
| [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md) | Konvensi dan kontrak API usulan |
| [`docs/MEDIA_CLOUDINARY.md`](docs/MEDIA_CLOUDINARY.md) | Upload, akses, transformasi, dan lifecycle media |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Arah merek, token, komponen, aksesibilitas |
| [`docs/ROADMAP_TASKS.md`](docs/ROADMAP_TASKS.md) | Prioritas, fase, task, dependensi, risiko |

### Ringkasan untuk manajemen

- [`docs/01-consep-dan-ringkasan-eksekutif.md`](docs/01-consep-dan-ringkasan-eksekutif.md)
- [`docs/02-prd.md`](docs/02-prd.md)
- [`docs/03-user-flows.md`](docs/03-user-flows.md)
- [`docs/04-erd-proposal.md`](docs/04-erd-proposal.md)
- [`docs/05-arsitektur-dan-keputusan-teknologi.md`](docs/05-arsitektur-dan-keputusan-teknologi.md)
- [`docs/06-roadmap-pengembangan.md`](docs/06-roadmap-pengembangan.md)
- [`docs/07-outline-presentasi.md`](docs/07-outline-presentasi.md)

### Audit dan rencana

- [`docs/reports/analysis/`](docs/reports/analysis/) — audit read-only
- [`docs/reports/testing/`](docs/reports/testing/) — laporan pengujian
- [`docs/plan/`](docs/plan/) — rencana implementasi

---

## Batasan

- Dokumen usulan **tidak** berarti fitur sudah disetujui atau dijadwalkan.
- Kebijakan perusahaan, biaya, SLA, hukum, dan detail API eksternal harus dikonfirmasi ke pemilik keputusan.
- Jangan menambah dependensi, mengubah skema, atau menjalankan migrasi hanya berdasarkan dokumen usulan.
- Jangan menyalin atau menulis kredensial ke dokumentasi, log, atau percakapan.

## Lisensi

MIT — lihat [`LICENSE.md`](LICENSE.md).
