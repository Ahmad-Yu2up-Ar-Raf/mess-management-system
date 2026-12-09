# 5. Arsitektur dan Keputusan Teknologi

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan arsitektur. Detail auth, state, validasi, error, migrasi, backup, dan hosting ada di [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md).

> **Label:** **Kondisi saat ini (terverifikasi)** · **Usulan** · **Perlu konfirmasi**

---

## 1. Arsitektur Saat Ini (Terverifikasi)

| Komponen | Teknologi | Keterangan |
|---|---|---|
| Framework | Next.js `15.5.29`, App Router | Dev memakai Turbopack |
| UI | React `19.3.1`, Tailwind CSS `4.3.5` | Komponen Radix/shadcn |
| Backend | Server Components + Server Actions | Tidak ada REST API terpisah |
| Basis data | Supabase PostgreSQL | Drizzle ORM `0.45.4` + driver `postgres` |
| Autentikasi | Supabase Auth | `profiles.id = auth.users.id` |
| Validasi | Zod `4.6.7` | Form dan action |
| Tabel/grafik | TanStack Table, Recharts | Ekspor ExcelJS |

**Alur request:** browser → Next.js App Router → Server Action/query → Drizzle → Supabase PostgreSQL. Supabase Auth menangani sesi dan callback.

**Kelemahan terverifikasi:**

- Koneksi Drizzle memakai role `postgres`, sehingga **RLS dilewati**; otorisasi bergantung pada kode aplikasi.
- Beberapa action memakai `user!.id` tanpa pemeriksaan null.
- Scope `user_id` belum konsisten di semua query dan mutasi.
- Data hunian belum memiliki riwayat, kamar tidur, atau tempat tidur.
- Migrasi `0000`/`0001` tidak sesuai database live.
- Belum ada audit log, backup runbook, atau observability terstruktur.

---

## 2. Tumpukan Usulan (Belum Disetujui)

**Usulan:** frontend dan backend dipisah agar lebih mudah diuji, diintegrasikan, dan dikembangkan jangka panjang.

| Lapisan | Usulan | Status |
|---|---|---|
| Frontend | React + Vite + TypeScript | Usulan |
| UI | Tailwind CSS + shadcn/ui | Usulan |
| Routing | React Router | Usulan |
| State klien | Zustand | Usulan |
| Data server | TanStack Query | Usulan |
| Form | TanStack Form + Zod | Usulan |
| HTTP client | Ky | Usulan |
| Backend | Laravel API | Usulan |
| Basis data | PostgreSQL (Neon, Supabase, atau on-premises) | Perlu konfirmasi |
| Media | Cloudinary | Usulan |
| Autentikasi | Laravel auth / token / penyedia identitas | Perlu konfirmasi |

**Peringatan:** tumpukan ini **bukan keputusan**. Migrasi ke React/Vite + Laravel berarti menulis ulang sebagian besar aplikasi dan memerlukan evaluasi biaya, waktu, serta risiko.

**Alternatif yang lebih murah:** pertahankan Next.js + Supabase, perbaiki otorisasi dan model data, lalu pisahkan API hanya jika ada kebutuhan nyata (misalnya aplikasi seluler atau integrasi lintas sistem).

---

## 3. Perbandingan Hosting

| Aspek | Cloud terkelola | On-premises | Hybrid |
|---|---|---|---|
| Keamanan | Tergantung kebijakan vendor | Kendali penuh atas jaringan dan akses fisik | Data sensitif lokal |
| Keandalan | Tergantung uptime vendor dan internet | Tergantung listrik, jaringan, dan hardware | Komponen penting tetap lokal |
| Backup | Otomatis sesuai paket | Harus dikelola tim IT | Campuran |
| Perawatan | Vendor | Tim IT perusahaan | Dibagi |
| Konektivitas | Butuh internet | Jaringan lokal | Lokal prioritas |
| Biaya | Langganan | Investasi hardware + operasional | Campuran |
| Kendali | Terbatas | Penuh | Sebagian besar |

**Rekomendasi awal:**

1. Tetap di cloud terkelola untuk fase stabilisasi dan MVP.
2. Siapkan desain database dan API yang portabel agar perpindahan hosting tidak menulis ulang aplikasi.
3. Pilih on-premises hanya jika ada kebutuhan kendali data yang jelas, tim IT yang mampu, dan rencana backup/restore teruji.
4. Jangan memilih hosting berdasarkan asumsi biaya; angka biaya harus dikonfirmasi.

---

## 4. Autentikasi dan Otorisasi

**Kondisi saat ini:** Supabase Auth; `profiles.id = auth.users.id`; `profiles.role` adalah **peran pekerjaan**, bukan peran aplikasi. RLS aktif, tetapi koneksi `postgres` melewati RLS.

**Usulan:**

- Pisahkan akun login (`app_users`), peran aplikasi (`roles`), dan scope (`user_role_scopes`).
- Terapkan RBAC + scope tower/unit di backend.
- Gunakan role database non-superuser dan RLS sebagai lapisan kedua.
- Tolak akses secara default; audit perubahan kritis.
- Jangan pernah menaruh service key di browser.

---

## 5. API, State, dan Validasi

**Usulan kontrak API:** REST versioned (`/api/v1/...`), JSON, autentikasi bearer/token, error konsisten, pagination, dan idempotency untuk operasi tulis. Detail endpoint ada di [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md).

**Pembagian state:**

- Server state: TanStack Query.
- State UI lokal: React/Zustand seperlunya.
- Form: TanStack Form + Zod.
- Jangan menggandakan data server ke store global.

**Validasi:** Zod di klien dan backend; validasi bisnis (kapasitas, konflik, gender, lease) wajib di backend. Error `409` untuk konflik, `422` untuk validasi, `403` untuk akses.

---

## 6. Integrasi API Karyawan (Usulan)

| Aspek | Keterangan |
|---|---|
| Arah | API perusahaan → DormFlow |
| Data | Identitas dan status kerja yang disepakati |
| Batas | Tidak boleh mengubah assignment, peran, atau data keuangan |
| Konflik | Ditampilkan untuk review admin, bukan merge otomatis |
| Idempotency | Gunakan `external_id` dan kunci idempotensi |
| Audit | Catat setiap sinkronisasi dan keputusan konflik |

**Perlu konfirmasi:** ketersediaan API, format data, autentikasi, pemilik, SLA, dan aturan retensi.

---

## 7. Migrasi, Backup, dan Keamanan

- **Migrasi:** baseline dari skema live; expand → backfill → contract; jangan replay `0000`/`0001`.
- **Backup:** harian + PITR bila tersedia; uji restore sebelum go-live dan setelah perubahan besar.
- **RPO/RTO:** belum ditetapkan; harus diputuskan manajemen.
- **Keamanan:** TLS, enkripsi at-rest, least privilege, audit akses, minimalisasi PII, dan larangan menyalin kredensial ke dokumen/log.
- **Observability:** log terstruktur, error tracking, metrik query lambat, dan alert backup gagal.

---

## 8. Keputusan yang Dibutuhkan

1. Cloud, on-premises, atau hybrid?
2. Lanjutkan Next.js atau pindah ke React/Vite + Laravel?
3. Solusi autentikasi jika keluar dari Supabase?
4. Apakah API karyawan tersedia?
5. Siapa yang mengelola infrastruktur dan backup?
6. Berapa target RPO/RTO?
7. Apakah aplikasi perlu tersedia tanpa internet?

---

## 9. Tautan

- Arsitektur lengkap: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- Kontrak API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Database: [`docs/DATABASE.md`](./DATABASE.md)
- Roadmap: [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md)
