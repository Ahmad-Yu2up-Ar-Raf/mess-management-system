# Audit Dokumentasi dan Konsep — Floor Menuju Sistem Manajemen Asrama

**Proyek:** Floor Management System (`C:\Dev\Web\Floor-management-system`)
**Tanggal audit:** 9 Desember 2026
**Sumber tugas:** `docs/TASK.md`
**Mode:** audit dokumentasi dan pembacaan kode secara read-only. Tidak ada perubahan kode, konfigurasi, dependensi, skema, atau data basis data.

---

## 1. Ringkasan Eksekutif

Floor saat ini adalah aplikasi manajemen mess dan kamar yang sudah berjalan, tetapi **istilah dan model datanya belum memisahkan empat konsep fisik yang berbeda**:

1. **Tower/gedung** — lokasi fisik tempat unit berada.
2. **Unit sewaan (apartment)** — unit yang disewa perusahaan; sering disebut “mess” dalam percakapan sehari-hari.
3. **Kamar tidur (bedroom)** — ruang di dalam unit; satu unit umumnya memiliki hingga dua kamar tidur.
4. **Tempat tidur (bed)** — slot hunian aktual; satu kamar tidur dapat berisi tempat tidur bertingkat.

Pada aplikasi saat ini, tabel `mess` dipakai sebagai pengelompokan setingkat tower, tabel `rooms` dipakai sebagai unit, dan tabel `employes.roomId` hanya menyimpan unit saat ini. **Tidak ada entitas kamar tidur, tempat tidur, atau riwayat penugasan.** Akibatnya, kapasitas, perpindahan penghuni, masa tinggal, dan laporan hunian belum dapat dipertanggungjawabkan secara historis.

Dokumentasi yang ada sudah memiliki arah yang baik, tetapi beberapa klaim tidak lagi sesuai kode dan ada istilah yang saling bertabrakan. Revisi dokumentasi harus menjadikan **kondisi terverifikasi**, **usulan**, dan **hal yang masih perlu dikonfirmasi** sebagai tiga lapisan yang tidak tercampur.

---

## 2. Metode dan Batas Audit

### 2.1 Yang diperiksa

- Seluruh Markdown di `docs/` dan `README.md`.
- `package.json`, `src/db/schema.ts`, `src/db/relations.ts`, `src/db/migrations/0002_*.sql`.
- Rute di `src/app`, guard `src/app/dashboard/layout.tsx`, middleware Supabase, validasi Zod, dan server action utama.
- Query kapasitas/eligibilitas (`src/queries/rooms/room-eligibility.ts`, query tabel mess/rooms/employee).
- Laporan audit sebelumnya di `docs/reports/analysis/01`–`07` dan laporan pengujian.
- Referensi read-only: `DESIGN.md` dan `src/styles/index.css` GSK; repositori `mess-management-system` dan `umkm-catering-system`; dokumentasi frontend catering.

### 2.2 Yang tidak dilakukan

- Tidak menjalankan migrasi, seed, atau query yang mengubah data.
- Tidak mengubah kode, konfigurasi, dependensi, atau berkas non-Markdown.
- Tidak memverifikasi kebijakan perusahaan, harga, SLA, atau kepatuhan hukum.
- Tidak mengklaim telah membaca setiap baris kode yang tidak relevan.

### 2.3 Batas keandalan data live

Angka data live yang dikutip berasal dari audit read-only terakhir (`07-room-mess-dropdown-reproduction.md`, 8 Desember 2026): **6 mess, 26 room, 203 employes untuk seluruh proyek; 5 mess, 25 room, 199 employes untuk pemilik target.** Angka ini adalah snapshot, bukan kebijakan dan bukan janji bahwa data akan tetap sama.

---

## 3. Kondisi Saat Ini (Terverifikasi)

### 3.1 Tumpukan teknologi

| Lapisan      | Kondisi terverifikasi                                                       | Bukti                                 |
| ------------ | --------------------------------------------------------------------------- | ------------------------------------- |
| Framework    | Next.js `15.5.29`, App Router, Turbopack untuk dev                          | `package.json`                        |
| UI           | React `19.3.1`, Tailwind CSS `4.3.5`, komponen Radix/shadcn, lucide-react   | `package.json`                        |
| Bahasa       | TypeScript `5`                                                              | `package.json`                        |
| Basis data   | Supabase PostgreSQL `15.8`                                                  | audit `02`                            |
| ORM          | Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, driver `postgres` `3.4.5`      | `package.json`, `src/db/index.ts`     |
| Autentikasi  | Supabase Auth (`@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.120.0`) | `package.json`, `src/utils/supabase`  |
| Validasi     | Zod `4.6.7`, `nuqs` `2.10.3`                                                | `package.json`, `src/lib/validations` |
| Tabel/data   | TanStack Table `8.21.3`, Recharts `3.11.3`, dnd-kit, ExcelJS `4.4.0`        | `package.json`                        |
| Pola backend | Server Components + Server Actions; tidak ada REST API terpisah             | `src/app`, `src/lib/action`           |

**Catatan:** Beberapa dokumen lama masih menyebut Next.js `15.2.4`, Drizzle `0.43.1`, Tailwind `4.0`, dan Supabase SSR `0.6.1`. Angka tersebut **stale** dan harus diperbarui.

### 3.2 Rute dan fitur yang benar-benar ada

| Rute                            | Fungsi                                             | Guard            |
| ------------------------------- | -------------------------------------------------- | ---------------- |
| `/`                             | Redirect ke `/dashboard`                           | —                |
| `/sign-in`, `/sign-up`          | Autentikasi Supabase                               | Publik           |
| `/getting_started`              | Onboarding profil                                  | `getUser()`      |
| `/dashboard`                    | Ringkasan metrik dan grafik dengan rentang tanggal | Layout dashboard |
| `/dashboard/mess`               | Daftar mess, filter, ekspor, CRUD                  | Layout dashboard |
| `/dashboard/mess/[id]`          | Detail mess                                        | Layout dashboard |
| `/dashboard/mess/[id]/rooms`    | Daftar room dalam mess                             | Layout dashboard |
| `/dashboard/mess/[id]/employe`  | Daftar karyawan dalam mess                         | Layout dashboard |
| `/dashboard/rooms`              | Daftar room, filter, ekspor, CRUD                  | Layout dashboard |
| `/dashboard/rooms/[id]`         | Detail room                                        | Layout dashboard |
| `/dashboard/rooms/[id]/employe` | Daftar karyawan dalam room                         | Layout dashboard |
| `/dashboard/employe`            | Daftar karyawan, filter, ekspor, CRUD              | Layout dashboard |
| `/dashboard/analytics`          | Analitik tambahan                                  | Layout dashboard |
| `/api/auth/callback`            | Pertukaran kode Supabase                           | Publik           |

**Temuan:** menu sidebar memiliki tautan `/dashboard/inventory` yang tidak memiliki rute. Ini adalah tautan mati, bukan fitur yang sudah ada.

### 3.3 Entitas dan relasi saat ini

```text
profiles (id = auth.users.id)
   │
   ├──< mess (user_id)          ← dipakai sebagai kelompok setingkat tower
   │       │
   │       └──< rooms (mees_id) ← dipakai sebagai unit; nama kolom salah eja
   │               │
   │               └──< employes ("roomId", ON DELETE SET NULL)
   │
   └──< employes (user_id)
```

- `profiles.id` adalah UUID yang sama dengan `auth.users.id`.
- `mess`, `rooms`, dan `employes` semuanya memiliki `user_id → profiles.id`.
- `rooms.mees_id → mess.id` (nama kolom `mees_id` adalah warisan dan **kanonik di database live**).
- `employes."roomId" → rooms.id` dengan `ON DELETE SET NULL`.
- Nama `mess.name`, `rooms.name`, dan `employes.name` unik secara global; ini akan menjadi masalah jika satu perusahaan punya banyak tower/unit dengan nama serupa.
- `employes` hanya menyimpan **satu unit saat ini**; tidak ada riwayat, tanggal mulai, tanggal selesai, atau tempat tidur.

### 3.4 Kapasitas dan status

**Kondisi saat ini (terverifikasi):**

- `mess.capacity_room` membatasi jumlah `rooms` yang boleh dibuat dalam satu mess.
- `mess.capacity_employe` bersifat informasional; tidak dipakai untuk validasi.
- `rooms.capacity` adalah jumlah penghuni yang diizinkan per room/unit.
- `mess.status_capacity` dan `rooms.status_capacity` disimpan di database dan diperbarui trigger.
- Trigger room menghitung **semua** karyawan di room, tanpa melihat `employes.status`.
- Trigger mess (setelah migrasi `0002`) menandai `full` jika **semua room** berstatus `full`; bukan berdasarkan jumlah room terhadap `capacity_room`.
- `assertRoomSlotAvailable()` di `src/lib/action/rooms-actions.ts` mengunci baris mess dan menolak pembuatan room baru jika jumlah room sudah mencapai `capacity_room`.
- `assignableMessWhere()` sengaja mengabaikan `status_capacity` dan memakai jumlah room terhadap `capacity_room`.

**Konsekuensi:** “penuh” saat ini berarti “semua unit sudah penuh”, bukan “semua tempat tidur terisi”. Karena tidak ada tempat tidur, kapasitas 8 penghuni per unit hanya angka, bukan konfigurasi fisik yang dapat diaudit.

### 3.5 Autentikasi dan otorisasi

- Login memakai Supabase Auth; sesi diperbarui middleware pada setiap request yang cocok.
- Layout dashboard memanggil `getUser()`, lalu memeriksa `profiles.name`; jika kosong, diarahkan ke `/getting_started`.
- Setiap halaman dashboard juga memanggil `getUser()` lagi; terjadi pengulangan round-trip autentikasi.
- **Drizzle terhubung sebagai role `postgres`**, sehingga RLS Supabase **tidak berlaku** untuk query aplikasi. Otorisasi harus dilakukan di kode.
- Server action terbaru sudah banyak yang menambahkan `eq(table.userId, user.id)` dan pengecekan sesi, tetapi beberapa jalur masih memakai `user!.id` tanpa guard null dan perlu diaudit ulang.
- `profiles.role` adalah enum **peran pekerjaan** (`supervisor`, `operator`, `engineer`, dan seterusnya), **bukan** peran aplikasi. Klaim README tentang “role-based access control” belum benar untuk kontrol akses aplikasi.
- Belum ada pemisahan peran Super Admin, Admin Area, Staf Fasilitas, Pimpinan Kamar, atau Penghuni.

### 3.6 Migrasi dan indeks

- Migrasi `0000` dan `0001` membuat tabel `beds` dan kolom `employes.bed` yang **tidak ada di database live** dan tidak ada di `schema.ts`. Migrasi tersebut tidak boleh diputar ulang.
- Migrasi `0002` bersifat idempotent dan memperbaiki aturan status mess serta mengganti nama data seed.
- Indeks yang ada hanya primary key dan unique constraint pada nama/email. Belum ada indeks untuk `user_id`, `mees_id`, `"roomId"`, `status`, `status_capacity`, `gender`, `role`, atau `created_at`.
- Belum ada riwayat migrasi Drizzle yang dapat dijadikan baseline di database live.

### 3.7 Fitur yang belum ada

- Riwayat penugasan dan perpindahan penghuni.
- Kamar tidur dan tempat tidur sebagai entitas.
- Tanggal masuk, tanggal keluar, masa tinggal, dan peringatan kedaluwarsa.
- Fasilitas, aturan, jadwal tugas, dan pimpinan kamar.
- Laporan kerusakan/maintenance dan lampiran foto.
- Impor spreadsheet dengan pratinjau dan penanganan duplikat.
- Cloudinary atau manajemen media.
- Integrasi API karyawan perusahaan.
- Notifikasi WhatsApp.
- Layout kamar 2D interaktif.
- Tampilan drag-and-drop penugasan.
- Peran dan matriks izin aplikasi.
- Audit log.
- Pengujian otomatis yang mencakup alur kritis.

---

## 4. Audit Dokumen yang Ada

### 4.1 `README.md`

| Klaim                                    | Kenyataan                                                                              | Tindakan                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| “Next.js 14+”                            | Next.js `15.5.29`                                                                      | Perbarui                                                  |
| Struktur root `app/`, `lib/`, `drizzle/` | Kode di `src/app`, `src/lib`, `src/db`                                                 | Perbarui                                                  |
| `npm run db:generate`, `db:migrate`      | Tidak ada di `package.json`; yang ada `db:indexes`, `db:seed`, `test:room-eligibility` | Perbarui                                                  |
| `.env.example` ada                       | Tidak ada                                                                              | Hapus klaim atau buat contoh terpisah (di luar tugas ini) |
| `tailwind.config.js`                     | Tidak ada; Tailwind 4 memakai konfigurasi CSS/PostCSS                                  | Perbarui                                                  |
| “Real-time sync”                         | Tidak ada subscription realtime; hanya cache dan revalidasi                            | Koreksi                                                   |
| “Role-based access control”              | Belum ada RBAC aplikasi; hanya kepemilikan data                                        | Koreksi dan tandai usulan                                 |
| “Advanced analytics”                     | Ada grafik, tetapi ada bug tanggal pada seri tertentu dan `limit(30)` pada agregat     | Koreksi dengan catatan                                    |

### 4.2 Dokumen `01`–`07`

| Dokumen                                | Kekuatan                                               | Masalah utama                                                                                                                                                               |
| -------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-consep-dan-ringkasan-eksekutif.md` | Latar belakang dan tujuan sudah jelas                  | Masih menyebut stack lama; belum memisahkan tower/unit/bedroom/bed; belum ada ukuran keberhasilan yang terukur                                                              |
| `02-prd.md`                            | Struktur peran, kebutuhan, aturan, edge case sudah ada | Matriks izin belum rinci; aturan kapasitas masih memakai “kamar” untuk unit; belum ada MVP dan acceptance criteria                                                          |
| `03-user-flows.md`                     | Alur per peran sudah ada                               | Belum mencakup move-in/out, kedaluwarsa, maintenance, impor, integrasi review, drag-and-drop, dan konflik konkurensi                                                        |
| `04-erd-proposal.md`                   | ERD awal dan entitas baru sudah diusulkan              | Masih mencampur `MESS`/`ROOMS`/`EMPLOYES`; belum ada `towers`, `units`, `bedrooms`, `beds`; relasi `MESS → EMPLOYES` tidak tepat; belum ada constraint dan strategi migrasi |
| `05-arsitektur...md`                   | Perbandingan hosting dan stack usulan sudah ada        | Salah menyebut `rows`; versi stack stale; belum ada auth/state/validation/error/migration/backup/security yang rinci; belum ada rekomendasi bertahap                        |
| `06-roadmap...md`                      | Fasa sudah terurut                                     | Belum ada task ID, dependensi, acceptance, ukuran usaha, MVP, dan urutan yang mempertimbangkan risiko data                                                                  |
| `07-outline...md`                      | Outline presentasi sudah ada                           | Belum memasukkan audit temuan, model domain baru, demo, dan keputusan konkret; ada salah ketik “Four Best Synery”                                                           |

### 4.3 Laporan audit lama

- `01`–`03` adalah baseline yang baik, tetapi beberapa angka dan versi sudah stale.
- `04`–`07` adalah riwayat perbaikan kapasitas/eligibilitas dan **tidak boleh ditimpa**; dokumen baru harus merujuk, bukan menggantikan.
- Laporan `07` adalah sumber terbaru untuk angka data live dan perilaku dropdown room.

---

## 5. Analisis Domain

### 5.1 Empat konsep yang harus dipisahkan

| Konsep       | Istilah usulan | Contoh                    | Hubungan                                                                                    |
| ------------ | -------------- | ------------------------- | ------------------------------------------------------------------------------------------- |
| Gedung       | `tower`        | Tower H                   | Satu tower memiliki banyak unit                                                             |
| Unit sewaan  | `unit`         | Tower H — Unit 505        | Satu unit berada di satu tower; memiliki banyak kamar tidur                                 |
| Kamar tidur  | `bedroom`      | Kamar A, Kamar B          | Satu unit memiliki 1–2 kamar tidur (asumsi)                                                 |
| Tempat tidur | `bed`          | A-01 (bawah), A-02 (atas) | Satu kamar tidur memiliki beberapa bed; satu bed dihuni maksimal satu orang pada satu waktu |

“Mess” dalam percakapan perusahaan **tidak boleh langsung dipakai sebagai nama tabel** karena artinya bergeser: kadang merujuk gedung, kadang unit. Dokumen harus menulis “unit” untuk unit sewaan dan “tower” untuk gedung.

### 5.2 Pemetaan data lama ke model baru

| Data lama                           | Kemungkinan pemetaan                           | Hal yang harus dikonfirmasi                                                                              |
| ----------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `mess` (mis. “Tower H”)             | Menjadi `tower`                                | Apakah semua baris `mess` benar-benar gedung? Jika ada mess tunggal seperti “Rajawali”, apakah itu unit? |
| `rooms` (mis. “Tower H - Unit 505”) | Menjadi `unit`                                 | Apakah nama room selalu berisi nomor unit? Apakah ada unit yang berdiri sendiri tanpa tower?             |
| `rooms.capacity` (mis. 8)           | Menjadi jumlah bed di unit                     | Berapa kamar tidur dan berapa bed per kamar? Apakah 8 = 2 kamar × 4 bed?                                 |
| `employes.roomId`                   | Menjadi assignment aktif ke bed                | Bed mana yang ditempati setiap orang? Data lama tidak menyimpan bed.                                     |
| `mess.capacity_room`                | Menjadi batas jumlah unit per tower (opsional) | Apakah angka ini masih relevan setelah unit dipisahkan?                                                  |
| `status_capacity`                   | Diturunkan dari occupancy                      | Apakah status perlu disimpan sebagai cache, atau cukup dihitung?                                         |

**Usulan:** jangan memetakan otomatis `capacity` menjadi bed tanpa verifikasi lapangan. Buat proses migrasi bertahap: buat tower/unit, buat kamar tidur dan bed sesuai denah yang dikonfirmasi, lalu tugaskan penghuni ke bed. Jika denah belum diketahui, tandai unit sebagai “perlu verifikasi” dan jangan mengaktifkan penugasan baru sampai layout lengkap.

### 5.3 Aturan kapasitas yang diusulkan

1. **Kapasitas unit = jumlah bed aktif** (bukan angka manual).
2. **Kapasitas kamar tidur = jumlah bed aktif di kamar itu**, dengan batas maksimum yang dapat dikonfigurasi (asumsi awal 4).
3. **Jumlah kamar tidur per unit** dapat dibatasi (asumsi awal 2), tetapi harus dapat diubah.
4. Satu bed hanya boleh memiliki **satu assignment aktif**.
5. Satu karyawan hanya boleh memiliki **satu assignment aktif**.
6. Assignment harus berada dalam rentang sewa unit yang aktif, kecuali ada persetujuan tertulis (perlu konfirmasi).
7. Status “tersedia/penuh” **dihitung** dari assignment aktif dan bed aktif; jangan menjadi sumber kebenaran yang dapat diedit manual.
8. Bed yang rusak/dirawat (`out_of_service`) tidak dihitung sebagai kapasitas tersedia.

### 5.4 Riwayat dan perpindahan

- Riwayat disimpan sebagai baris assignment dengan `started_at`, `planned_end_at`, `ended_at`, dan `end_reason`.
- Perpindahan adalah **satu transaksi**: tutup assignment lama, buat assignment baru, catat aktor dan alasan.
- Assignment lama tidak dihapus saat karyawan pindah, keluar, atau dihapus dari master data.
- Karyawan yang dihapus/dinonaktifkan harus tetap memiliki jejak historis; gunakan arsip, bukan hard delete.
- Tanggal efektif dan tanggal pencatatan harus dibedakan; perubahan mundur (backdate) memerlukan izin dan alasan.

### 5.5 Masa tinggal dan kedaluwarsa

- Karyawan tetap dapat memiliki assignment tanpa tanggal selesai.
- Magang/PKL dan kontrak memiliki `planned_end_at`.
- Sistem memberi peringatan sebelum tanggal berakhir dan menandai assignment yang melewati tanggal.
- Sistem **tidak otomatis mengeluarkan** penghuni; keputusan keluar harus dicatat oleh admin agar tidak ada data yang hilang.
- Unit dengan sewa berakhir harus memicu peringatan kepada admin, bukan langsung menonaktifkan penghuni.

---

## 6. Kesenjangan terhadap Kebutuhan Tugas

| Kebutuhan dalam `docs/TASK.md`                | Kondisi saat ini            | Kesenjangan                                      | Dokumen tujuan                                  |
| --------------------------------------------- | --------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| Konsep eksekutif, masalah, manfaat, risiko    | Ada, sebagian stale         | Perlu penyelarasan istilah dan bukti             | `01`, `docs/PRD.md`                             |
| Peran dan matriks izin                        | Belum ada RBAC              | Perlu rancangan peran + scope                    | `docs/PRD.md`, `02`                             |
| Aturan bisnis dan edge case                   | Ada sebagian                | Perlu aturan kapasitas, konflik, retensi         | `docs/PRD.md`                                   |
| Alur semua peran                              | Ada sebagian                | Perlu move-in/out, maintenance, impor, integrasi | `03`, `docs/PRD.md`                             |
| ERD dengan riwayat dan kapasitas              | Ada, masih mencampur konsep | Perlu ERD baru dan constraint                    | `04`, `docs/DATABASE.md`                        |
| Prioritas fitur dan MVP                       | Belum                       | Perlu MoSCoW dan fase                            | `docs/ROADMAP_TASKS.md`, `06`                   |
| Arsitektur, API, auth, state, validasi, error | Sebagian                    | Perlu rancangan menyeluruh                       | `docs/ARCHITECTURE.md`, `docs/API_CONTRACTS.md` |
| Migrasi, backup, keamanan                     | Sebagian                    | Perlu baseline dan prosedur                      | `docs/DATABASE.md`, `docs/ARCHITECTURE.md`      |
| Integrasi API karyawan                        | Konsep saja                 | Perlu kontrak dan alur review                    | `docs/API_CONTRACTS.md`                         |
| Perbandingan hosting                          | Ada                         | Perlu kriteria keputusan dan batasan biaya       | `docs/ARCHITECTURE.md`, `05`                    |
| Cloudinary lifecycle                          | Belum                       | Perlu alur upload, akses, hapus                  | `docs/MEDIA_CLOUDINARY.md`                      |
| Impor spreadsheet                             | Belum                       | Perlu preview, validasi, duplikat, error report  | `docs/PRD.md`, `docs/API_CONTRACTS.md`          |
| Drag-and-drop aksesibel                       | Belum                       | Perlu alternatif keyboard dan konfirmasi         | `docs/DESIGN_SYSTEM.md`, `03`                   |
| Maintenance + WhatsApp                        | Belum                       | Perlu status, SLA, biaya, privasi                | `docs/PRD.md`, `docs/ARCHITECTURE.md`           |
| Design system khas Floor                      | Belum                       | Perlu token dan aturan                           | `docs/DESIGN_SYSTEM.md`                         |
| Roadmap dan slide                             | Ada, umum                   | Perlu bukti, demo, keputusan                     | `docs/ROADMAP_TASKS.md`, `06`, `07`             |

---

## 7. Risiko yang Ditemukan

| Risiko                                      | Dampak                               | Mitigasi dokumentasi                                              |
| ------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------- |
| Istilah “mess”/“room” ambigu                | Salah desain skema dan laporan       | Glosarium wajib; gunakan tower/unit/bedroom/bed                   |
| Data lama tidak memiliki bed                | Migrasi tidak dapat langsung akurat  | Migrasi bertahap + status “perlu verifikasi”                      |
| Drizzle memakai `postgres` dan melewati RLS | Akses lintas pemilik                 | Wajib scope `owner_id` di setiap query; RLS sebagai lapisan kedua |
| Migrasi `0000`/`0001` stale                 | Kerusakan skema jika diputar ulang   | Baseline baru; jangan replay; dokumentasikan                      |
| Kapasitas manual bisa diedit                | Overbooking                          | Kapasitas diturunkan dari bed; validasi transaksi                 |
| Konkurensi dua admin                        | Dua orang menempati satu bed         | Row lock + partial unique index + 409                             |
| Hard delete karyawan/unit                   | Riwayat hilang                       | Arsip/soft delete; FK restrict untuk histori                      |
| Cloudinary tanpa lifecycle                  | Biaya dan data yatim                 | Metadata aset, orphan sweep, retensi                              |
| Impor tanpa pratinjau                       | Data ganda/rusak                     | Preview, validasi baris, idempotency, laporan error               |
| API karyawan tidak tersedia                 | Integrasi tidak dapat direncanakan   | Tandai `Perlu konfirmasi`; jangan asumsikan format                |
| WhatsApp tanpa persetujuan                  | Pelanggaran privasi                  | Opt-in, template, audit, penyedia belum dipilih                   |
| Dokumen saling bertentangan                 | Keputusan salah                      | Satu sumber kebenaran per topik + tautan                          |
| Klaim “real-time”/“RBAC”                    | Ekspektasi manajemen tidak terpenuhi | Koreksi README dan label usulan                                   |

---

## 8. Arsitektur Dokumentasi yang Diusulkan

Untuk menghindari duplikasi, dokumen baru menjadi **sumber kebenaran teknis**, sedangkan dokumen bernomor menjadi **ringkasan untuk manajemen** yang menautkan ke sumber tersebut.

| Topik                                      | Sumber kebenaran                            | Ringkasan manajemen                             |
| ------------------------------------------ | ------------------------------------------- | ----------------------------------------------- |
| Kebutuhan produk, peran, aturan, edge case | `docs/PRD.md`                               | `docs/02-prd.md`                                |
| Model data, ERD, migrasi, backup           | `docs/DATABASE.md`                          | `docs/04-erd-proposal.md`                       |
| Arsitektur, auth, state, hosting, keamanan | `docs/ARCHITECTURE.md`                      | `docs/05-arsitektur-dan-keputusan-teknologi.md` |
| Kontrak API dan integrasi                  | `docs/API_CONTRACTS.md`                     | `docs/05`, `docs/03`                            |
| Media Cloudinary                           | `docs/MEDIA_CLOUDINARY.md`                  | `docs/02`, `docs/05`                            |
| Design system                              | `docs/DESIGN_SYSTEM.md`                     | `docs/07`                                       |
| Prioritas, MVP, roadmap, task              | `docs/ROADMAP_TASKS.md`                     | `docs/06-roadmap-pengembangan.md`               |
| Konsep eksekutif                           | `docs/01-consep-dan-ringkasan-eksekutif.md` | —                                               |
| Alur pengguna                              | `docs/03-user-flows.md`                     | —                                               |
| Aturan untuk agen/kontributor              | `AGENTS.md`                                 | —                                               |
| Indeks proyek                              | `README.md`                                 | —                                               |

Setiap dokumen wajib memakai label:

- **Kondisi saat ini (terverifikasi)** — ada bukti di kode/dokumen audit.
- **Usulan** — rekomendasi yang belum diputuskan.
- **Perlu konfirmasi** — keputusan perusahaan yang tidak boleh diisi oleh penulis.

---

## 9. Asumsi yang Perlu Dikonfirmasi

1. Perusahaan menyewa unit apartment di beberapa tower; satu unit umumnya memiliki maksimal dua kamar tidur.
2. Satu kamar tidur maksimal empat penghuni, dengan tempat tidur bertingkat.
3. Setiap unit memiliki dapur/kamar mandi bersama atau fasilitas tertentu; daftar fasilitas belum diketahui.
4. Gender penghuni harus cocok dengan kebijakan unit/tower; kebijakan “mixture” belum jelas.
5. Masa tinggal karyawan tetap, kontrak, dan magang/PKL berbeda; durasi dan perpanjangannya belum diketahui.
6. Perusahaan memiliki atau akan memiliki API karyawan; format, autentikasi, dan pemilik API belum diketahui.
7. WhatsApp adalah kanal notifikasi yang diinginkan; penyedia, biaya, dan persetujuan penerima belum diketahui.
8. Cloudinary dapat dipakai untuk foto unit dan bukti maintenance; klasifikasi data sensitif belum ditetapkan.
9. Hosting cloud, on-premises, atau hybrid belum diputuskan; tim IT dan anggaran belum diketahui.
10. Siapa yang berwenang menetapkan pimpinan kamar, menyetujui perpindahan, dan menghapus data belum ditetapkan.

---

## 10. Rencana Verifikasi

1. Semua tautan relatif di README dan dokumen diperiksa.
2. Semua blok Mermaid divalidasi secara lokal; bila memungkinkan, validasi melalui Mermaid API (biaya 1 kredit per validasi — **tidak dijalankan tanpa persetujuan**).
3. Label `Kondisi saat ini (terverifikasi)`, `Usulan`, dan `Perlu konfirmasi` diperiksa konsistensinya.
4. Tidak ada angka biaya, SLA, atau kebijakan perusahaan yang ditemukan tanpa sumber.
5. `git diff --stat` dan `git status` memastikan hanya berkas Markdown yang berubah.
6. Diagram cloud Mermaid diperiksa melalui dashboard setelah pembuatan; status dan kredit dilaporkan terpisah.

---

## 11. Kesimpulan

Floor memiliki fondasi aplikasi yang nyata dan sudah dipakai, tetapi **model domainnya belum siap** untuk mengelola hunian apartment secara akurat. Prioritas tertinggi bukan menambah layar baru, melainkan:

1. Menetapkan glosarium tower/unit/bedroom/bed.
2. Membuat riwayat assignment dan kapasitas berbasis bed.
3. Menutup celah otorisasi dan baseline migrasi.
4. Baru kemudian menambah maintenance, impor, media, integrasi, dan notifikasi.

Dokumentasi ini disusun agar manajemen dapat memutuskan arah tanpa harus membaca kode, sementara tim teknis memiliki sumber kebenaran yang dapat diimplementasikan.
