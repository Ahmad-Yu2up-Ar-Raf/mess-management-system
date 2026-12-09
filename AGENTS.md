# AGENTS.md — Panduan Repositori DormFlow

Panduan ini berlaku untuk agen dan kontributor di repositori ini. Baca sebelum mengubah kode, dokumen, atau basis data.

---

## 1. Apa Repositori Ini

DormFlow adalah aplikasi manajemen mess, kamar, dan karyawan/magang PT Four Best Synergy yang **sudah berjalan** dengan Next.js, Supabase, dan Drizzle ORM.

Pengembangan menjadi sistem manajemen asrama yang lebih lengkap (tower → unit → kamar tidur → bed, riwayat assignment, maintenance, integrasi) masih berupa **usulan** di `docs/` dan **belum disetujui**.

**Fase saat ini:** dokumentasi dan analisis. Jangan mengubah kode, konfigurasi, dependensi, skema, atau data tanpa instruksi eksplisit.

---

## 2. Sumber Kebenaran

Urutan prioritas saat ada konflik:

1. **Kode dan skema live** — `src/db/schema.ts`, `src/db/relations.ts`, migrasi, dan perilaku runtime.
2. **Dokumen kanonik** — `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API_CONTRACTS.md`.
3. **Ringkasan manajemen** — `docs/01`–`07`.
4. **Audit dan rencana** — `docs/reports/` dan `docs/plan/` bersifat historis; jangan menganggapnya kondisi terbaru.

Jika dokumen bertentangan dengan kode, **kode menang**. Perbaiki dokumen dan catat alasannya.

---

## 3. Label Wajib

Setiap klaim tentang produk atau data harus memakai salah satu label:

- **Kondisi saat ini (terverifikasi)** — ada bukti di kode, migrasi, atau audit read-only.
- **Usulan** — rekomendasi yang belum disetujui; jangan tulis seolah sudah final.
- **Perlu konfirmasi** — keputusan perusahaan, vendor, biaya, hukum, atau API eksternal.

Jangan mengarang kebijakan, angka biaya, SLA, tanggal, atau detail API.

---

## 4. Glosarium Domain

| Istilah | Arti | Jangan disamakan dengan |
|---|---|---|
| Tower/gedung | Bangunan tempat unit berada | `mess` saat ini |
| Unit | Unit apartment yang disewa perusahaan | `rooms` saat ini |
| Kamar tidur | Ruang tidur di dalam unit | Unit |
| Tempat tidur | Slot tidur fisik, termasuk bunk | Kamar tidur |
| Penghuni | Karyawan/magang yang ditempatkan | Akun login |
| Assignment | Hubungan historis penghuni–bed | `employes.roomId` |
| Lease | Masa sewa unit | Masa tinggal penghuni |

Gunakan “unit”, “kamar tidur”, dan “tempat tidur” di dokumen baru. Sebut “mess”/“room” hanya untuk label UI lama atau nama tabel lama.

**Asumsi yang belum dikonfirmasi:** satu unit umumnya maksimal dua kamar tidur; satu kamar maksimal empat penghuni; bed dapat bertingkat; semua unit berada di tower.

---

## 5. Fakta Terverifikasi

- Next.js `15.5.29`, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.5`.
- Supabase PostgreSQL + Supabase Auth; Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, driver `postgres`.
- Tabel: `profiles`, `mess`, `rooms`, `employes`.
- `rooms.mees_id → mess.id`; `employes."roomId" → rooms.id ON DELETE SET NULL`.
- Tidak ada `bedrooms`, `beds`, riwayat assignment, fasilitas, maintenance, atau integrasi.
- `profiles.role` adalah peran pekerjaan, bukan RBAC aplikasi.
- Koneksi Drizzle memakai role `postgres`, sehingga RLS dilewati; otorisasi harus di lapisan aplikasi.
- Migrasi `0000`/`0001` membuat `beds` yang tidak ada di live; **jangan replay**.
- Rute aktif: `/dashboard`, `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/employe`, `/dashboard/analytics`; auth di `/sign-in`, `/sign-up`, `/getting_started`.

---

## 6. Batasan

- Jangan membaca, menyalin, atau menulis kredensial dari `.env` ke dokumen, log, atau jawaban.
- Jangan menjalankan `db:seed`, migrasi, atau query yang mengubah data tanpa izin.
- Jangan menghapus atau menimpa `docs/TASK.md` dan pekerjaan pengguna yang belum di-commit.
- Jangan menambah dependensi untuk tugas dokumentasi.
- Jangan memakai `git reset --hard`, `git clean`, atau memaksa push tanpa izin.
- Jangan mengklaim diagram cloud, deploy, atau verifikasi berhasil tanpa bukti.
- Jangan menyalin merek, warna, atau aset GSK; gunakan hanya sebagai inspirasi arah desain.

---

## 7. Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run lint` | ESLint |
| `npm run db:indexes` | Terapkan indeks |
| `npm run db:seed` | Seed data (**menulis**) |
| `npm run test:room-eligibility` | Verifikasi kelayakan room |

Tidak ada script `db:generate` atau `db:migrate` di `package.json`. Jangan mengarang perintah.

---

## 8. Struktur

```text
src/app/        App Router dan route
src/components/ Komponen UI
src/db/         schema, relations, migrations, seed
src/lib/        action, auth, validasi, export
src/queries/    Query baca
docs/           Dokumen kanonik, ringkasan, audit, rencana
scripts/        Skrip verifikasi
```

---

## 9. Peta Dokumen

| Dokumen | Peran |
|---|---|
| `docs/PRD.md` | Kebutuhan produk kanonik |
| `docs/ARCHITECTURE.md` | Arsitektur, auth, state, hosting, keamanan |
| `docs/DATABASE.md` | Skema, ERD, kapasitas, migrasi, backup |
| `docs/API_CONTRACTS.md` | Kontrak API usulan |
| `docs/MEDIA_CLOUDINARY.md` | Media dan lifecycle |
| `docs/DESIGN_SYSTEM.md` | Desain dan aksesibilitas |
| `docs/ROADMAP_TASKS.md` | Fase, task, dependensi |
| `docs/01`–`07` | Ringkasan manajemen; bukan sumber teknis utama |

---

## 10. Verifikasi Sebelum Selesai

1. Baca ulang file yang diubah.
2. Periksa tautan relatif dan nama file.
3. Pastikan blok Mermaid seimbang dan sintaksnya masuk akal.
4. Cari klaim stale: versi, rute, tabel, perintah.
5. Pastikan label kondisi/usulan/konfirmasi konsisten.
6. Jalankan `git status --short` dan `git diff --stat`; pastikan hanya file yang diminta berubah.
7. Laporkan apa yang tidak dapat diverifikasi.

---

## 11. Keputusan Terbuka

Jangan mengisi jawaban untuk:

- Hierarki dan denah fisik, jumlah tower/unit/kamar/bed.
- Kebijakan gender, masa tinggal, dan penunjukan pimpinan kamar.
- Peran aplikasi dan scope yang disetujui.
- Rekonstruksi data lama.
- Hosting cloud/on-premises/hybrid dan pemilik infrastruktur.
- Ketersediaan API karyawan.
- RPO/RTO, retensi, SLA, dan anggaran vendor.
