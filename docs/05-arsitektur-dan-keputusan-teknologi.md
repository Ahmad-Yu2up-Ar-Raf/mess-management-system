# 5. Arsitektur dan Keputusan Teknologi

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md`, `02-prd.md`, `03-user-flows.md`, dan `04-erd-proposal.md`.

---

## Convensi Status

- **Current (verified):** Terbukti dari repositori dan dokumen audit yang ada.
- **Proposed:** Usulan yang belum diputuhkan.
- **Needs confirmation:** Memerlukan keputusan pemangku kepentingan sebelum dilanjutkan.

---

## 1. Arsitektur Saat Ini (Current — terverifikasi)

Berdasarkan `package.json`, `drizzle.config.ts`, `src/db/schema.ts`, dan `docs/reports/analysis/01-repository-and-code-audit.md`:

| Komponen | Teknologi saat ini | Keterangan |
|---|---|---|
| Frontend | Next.js 15.2.4 (App Router), React 19, Tailwind CSS 4 | Dijalankan dengan Turbopack (`npm run dev`) |
| Backend / API | Next.js Server Actions + route API | Tidak ada backend terpisah; logika ada di `src/lib/action/*` dan `src/queries/*` |
| Basis data | Supabase (PostgreSQL 15.8) | Drizzle ORM 0.43.1 over `postgres-js` |
| Autentikasi | Supabase Auth | `profiles.id = auth.users.id` |
| Hosting pengembangan | Vercel (dev) | `localhost:3000` |
| Hosting produksi | Infrastruktur klien (belum ditetapkan) | README menyebut client-provided infrastructure |
| ORM / Migrasi | Drizzle Kit | Migrasi ada di `src/db/migrations` (terjadi drift) |
| Tabel | `profiles`, `mess`, `rows`, `employes` | `employes` (ejaan kanonik) hanya punya satu `room_id` |

**Temuan arsitektur saat ini:**
- Tidak ada backend terpisah (tidak ada `/frontend` dan `/backend` yang terpisah saat ini).
- Basis data terkait dengan Supabase cloud.
- Autentikasi diatur oleh Supabase Auth.
- RLS diaktifkan, tetapi koneksi Drizzle menggunakan peran `postgres` yang melewati RLS — otorisasi dijalankan di lapisan aplikasi.
- Tidak ada riwayat penugasan kamar, fasilitas kamar, aturan kamar, jadwal tugas, atau pimpinan kamar.

---

## 2. Perbandingan Opsi Hosting Basis Data

Perusahaan mempertimbangkan hosting basis data lokal/on-premensi sebagai alternatif cloud. Tabel berikut membandingkan tiga opsi.

| Aspek | Cloud (Supabase / PostgreSQL terkelola) | Lokal / On-premises | Hybrid |
|---|---|---|---|
| **Keamanan** | Data di luar jaringan perusahaan; tergantung pada kebijakan vendor | Data tetap di jaringan perusahaan; kendali penuh atas akses fisik dan jaringan | Data sensitif lokal, data non-sensitif cloud |
| **Keandalan** | Tergantung pada uptime vendor dan koneksi internet | Tergantung pada infrastruktur perusahaan (listrik, jaringan, hardware) | Bisa diatur agar komponen penting tetap lokal |
| **Cadangan data** | Cadangan otomatis oleh vendor | Perusahaan harus mengatur sendiri cadangan dan pemulihan | Campuran: cadangan otomatis cloud + cadangan lokal |
| **Perawatan** | Vendor mengurus pembaruan dan pemeliharaan | Tim IT perusahaan harus mengelola sendiri | Pembagian tanggung jawab antara vendor dan tim IT |
| **Konektivitas** | Memerlukan internet untuk mengakses | Dapat diakses dalam jaringan lokal tanpa internet | Akses lokal prioritas, cloud sebagai sinkronisasi |
| **Biaya** | Langganan berkelanjutan (operasional) | Investasi awal hardware + perawatan (kapital) | Biaya campuran |
| **Kendali perusahaan** | Terbatas pada kebijakan vendor | Penuh atas semua lapisan | Sebagian besar kendali |

**Catatan:** Tidak ada opsi yang diputuskan saat ini. Perusahaan perlu memilih berdasarkan toleransi risiko, kemampuan tim IT, dan anggaran.

---

## 3. Evaluasi Tumpukan Teknologi Saat Ini dan Usulan

### Tumpukan saat ini (Next.js + Supabase + Drizzle)

**Kekekalan:**
- Sudah terpasang dan berfungsi sebagai aplikasi awal.
- Frontend dan backend gabungan (monolith Next.js) memudahkan pengembangan awal.

**Keterbatasan:**
- Tidak terpisah antara frontend dan backend, sehingga sulit jika di masa depan ingin menambahkan aplikasi seluler atau backend terpisah.
- Terkait erat dengan Supabase cloud; pindah ke on-premises memerlukan penyesuaian koneksi basis data dan autentikasi.
- Autentikasi tergantung pada Supabase Auth; pindah basis data ke on-premensi perlu evaluasi ulang solusi autentikasi.

### Tumpukan yang diusulkan (belum diputuskan)

Dinyatakan dalam konteks perusahaan: frontend terpisah (React + Vite) dan backend terpisah (Laravel / PHP).

| Aspek | Tumpukan saat ini | Tumpukan usulan (React/Vite + Laravel) | Status |
|---|---|---|---|
| Frontend | Next.js (App Router) | React + Vite | **Proposed** |
| Backend | Next.js Server Actions / API Route | Laravel (PHP) | **Proposed** |
| Basis data | Supabase PostgreSQL | PostgreSQL / Neon / on-premises PostgreSQL | **Proposed** |
| Autentikasi | Supabase Auth | Laravel auth / custom | **Needs confirmation** |
| Arsitektur | Monolith (gabungan) | Terpisah (frontend + backend) | **Proposed** |

**Peringatan:** Tumpukan usulan (React/Vite + Laravel) **belum dipersetujui**. Ini hanya alternatif yang disebutkan dalam konteks perusahaan dan harus dievaluasi lebih lanjut sebelum diadopsi.

---

## 4. Peran Basis Data: PostgreSQL / Neon / On-premises

| Opsi | Deskripsi | Cocok untuk |
|---|---|---|
| Supabase PostgreSQL (cloud) | Basis data PostgreSQL terkelola dengan fitur Auth dan Realtime | Pengembangan awal, tim IT kecil, siap menggunakan cloud |
| Neon (PostgreSQL serverless) | PostgreSQL serverless dengan cabang basis data dan skala otomatis | Aplikasi dengan lalu lintas bervariasi, ingin mengurangi pengelolaan server |
| On-premises PostgreSQL | PostgreSQL diinstal di server perusahaan sendiri | Perusahaan yang ingin kendali penuh data dan tidak mengandalkan cloud |

**Rekomendasi awal:** Jika perusahaan memprioritaskan kendali data dan memiliki tim IT yang mampu mengelola server, on-premises PostgreSQL adalah opsi yang layak dipertimbangkan. Jika ingin meminimalkan perawatan infrastruktur, Supabase atau Neon tetap merupakan opsi yang valid.

**Needs confirmation:** Keputusan opsi basis data harus disetujui oleh manajemen dan tim IT.

---

## 5. Kontrak API dan Autentikasi

### Kontrak API (Proposed)

Jika backend dipisah (misalnya Laravel), frontend akan berkomunikasi dengan backend melalui REST API. Kontrak yang perlu dirancang:

- `GET /api/messes` — daftar mess
- `GET /api/rooms` — daftar kamar
- `GET /api/employees` — daftar karyawan/magang
- `POST /api/room-assignments` — menugaskan atau memindahkan karyawan ke kamar
- `GET /api/room-facilities` — fasilitas kamar
- `GET /api/room-rules` — aturan kamar
- `GET /api/duty-schedules` — jadwal tugas kamar

Semua endpoint harus dilindungi dengan autentikasi dan otorisasi (tenant scoping: pengguna hanya melihat data miliknya kecuali admin).

**Needs confirmation:** Detail endpoint, format request/response, dan kebijakan versioning API belum ditentukan.

### Autentikasi (Proposed)

- Saat ini: Supabase Auth.
- Jika pindah ke on-premises atau backend terpisah: perlu evaluasi solusi autentikasi alternatif (misalnya Laravel Auth, custom JWT, atau penyedia identitas lain).
- Data pengguna saat ini tersimpan di `profiles` dengan `id = auth.users.id`.

**Needs confirmation:** Solusi autentikasi untuk arsitektur baru belum ditentukan.

---

## 6. Integrasi dengan Sistem Karyawan Perusahaan (API)

Data karyawan di masa depan mungkin berasal dari API perusahaan bukan input manual.

| Aspek | Keterangan |
|---|---|
| Sumber data | API karyawan perusahaan (belum dikonfirmasi ada atau tidak) |
| Data yang disinkronkan | Nama, NIK, status karyawan, dan data identitas terkait |
| Arah integrasi | Dari API perusahaan ke sistem asrama (hanya baca data karyawan) |
| Keamanan | Integrasi hanya boleh menulis data karyawan, tidak mengubah akses atau menghapus data hunian |
| Pemetaan | Format data dari API perlu dipetakan ke skema sistem asrama |

**Needs confirmation:** Apakah perusahaan menyediakan API karyawan, format data, dan siapa yang mengelolanya.

---

## 7. Rekomendasi dengan Trade-off

Berdasarkan analisis saat ini, rekomendasi awal adalah:

1. **Pertahankan tumpukan saat ini (Next.js + Supabase + Drizzle)** untuk fase awal, karena sudah berfungsi dan meminimalkan risiko pengembangan.
2. **Jika perusahaan berkeinginan kuat untuk hosting on-premises:** lakukan evaluasi teknis terlebih dahulu untuk memindahkan basis data ke PostgreSQL on-premises dan mengevaluasi ulang autentikasi.
3. **Jangan beralih ke tumpukan usulan (React/Vite + Laravel) tanpa evaluasi terperinci**, karena perubahan besar ini akan mempengaruhi seluruh aplikasi dan membutuhkan pengembangan ulang sebagian besar fitur.
4. **Siapkan desain API terpisah** sejak awal agar di masa depan frontend dapat dihubungkan dengan backend terpisah jika diperlukan.

### Trade-off yang harus dipertimbangkan

| Keputusan | Keuntungan | Risiko |
|---|---|---|
| Tetap pakai Supabase cloud | Cepat dikembangkan, perawatan ringan | Data di luar jaringan perusahaan, biaya langganan |
| Pindah ke on-premises PostgreSQL | Kontrol penuh data, tidak tergantung vendor | Tim IT harus mengelola server dan cadangan sendiri |
| Pisahkan frontend + backend | Fleksibel untuk aplikasi seluler/backend lain | Biaya dan waktu pengembangan lebih besar |
| Integrasi API karyawan | Data karyawan otomatis, tidak input manual | Tergantung pada ketersediaan dan stabilitas API perusahaan |

---

## 8. Pertanyaan Keputusan untuk Manajemen

1. Apakah perusahaan menyetujui hosting basis data cloud, on-premises, atau hybrid?
2. Apakah tumpukan teknologi saat ini (Next.js + Supabase) dapat dilanjutkan, atau ingin beralih ke React/Vite + Laravel?
3. Apakah perusahaan memiliki API karyawan yang dapat diintegrasikan?
4. Siapa yang akan mengelola infrastruktur on-premises jika dipilih?
5. Solusi autentikasi apa yang diinginkan jika basis data dipindahkan keluar dari Supabase?

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Next.js 15, Supabase, Drizzle ORM, Supabase Auth | `package.json`, `drizzle.config.ts`, `src/db/schema.ts` | **Current (verified)** |
| Tidak ada backend terpisah saat ini | `src/app`, `src/lib/action`, `src/queries` | **Current (verified)** |
| RLS diaktifkan tapi Drizzle pakai `postgres` (melewati RLS) | `docs/reports/analysis/01-...`, `src/db/schema.ts` | **Current (verified)** |
| Tidak ada riwayat penugasan, fasilitas, aturan, jadwal tugas, pimpinan kamar | Audit kode | **Current (verified)** |
| Tumpukan usulan React/Vite + Laravel belum dipersetujui | `docs/TASK.md` | **Proposed / Needs confirmation** |
| Hosting lokal/on-premensi sedang dipertimbangkan | `docs/TASK.md` | **Needs confirmation** |
| Integrasi API karyawan perusahaan | `docs/TASK.md` | **Needs confirmation** |
