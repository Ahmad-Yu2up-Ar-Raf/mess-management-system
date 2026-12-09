# 7. Outline Presentasi untuk Manajemen

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** outline presentasi. Substansi mengacu pada dokumen kanonik; angka dan keputusan yang belum ada tidak boleh diisi.

---

## 1. Tujuan Presentasi

Meminta manajemen PT Four Best Synergy:

1. Menyetujui arah pengembangan DormFlow menjadi sistem manajemen asrama.
2. Menetapkan keputusan domain: hierarki tower/unit/kamar tidur/bed dan kebijakan hunian.
3. Menetapkan prioritas MVP dan pemilik keputusan.
4. Memilih arah hosting dan menentukan apakah integrasi API karyawan termasuk prioritas.

**Audiens:** manajemen, HRD, pengelola asrama, tim IT.
**Durasi:** 20–30 menit, termasuk tanya jawab.
**Nada:** fact-based; pisahkan kondisi saat ini, usulan, dan hal yang masih perlu dikonfirmasi.

---

## 2. Susunan Slide

| Slide | Judul | Isi inti | Sumber |
|---|---|---|---|
| 1 | Judul | DormFlow, PT Four Best Synergy, presenter, tanggal | — |
| 2 | Agenda | Masalah, kondisi saat ini, usulan, alur, data, arsitektur, roadmap, keputusan | — |
| 3 | Kondisi Saat Ini | Next.js + Supabase; `mess`, `rooms`, `employes`; belum ada bed/riwayat | `01`, `05` |
| 4 | Masalah Utama | Istilah campur, kapasitas tidak berbasis bed, riwayat hilang, input ganda | `01`, `02` |
| 5 | Dampak Bisnis | Laporan tidak akurat, risiko overbooking, sulit audit, operasional manual | `01` |
| 6 | Konsep Usulan | Tower → unit → kamar tidur → bed → penghuni | `01`, `04` |
| 7 | Ruang Lingkup | Termasuk, tidak termasuk, dan asumsi yang perlu dikonfirmasi | `02` |
| 8 | Peran Pengguna | Super Admin, Admin Area, Staf Fasilitas, Pimpinan Kamar, Penghuni, Auditor | `02` |
| 9 | Alur Assignment | Assign, transfer, move-out, expiry; konflik dan audit | `03` |
| 10 | Alur Operasional | Maintenance, fasilitas, impor, integrasi | `03` |
| 11 | ERD Konseptual | Tower/unit/bedroom/bed, assignment, riwayat, constraint | `04` |
| 12 | Kapasitas dan Riwayat | Kapasitas dari bed aktif; satu assignment aktif; `409` | `04`, `DATABASE.md` |
| 13 | Arsitektur Saat Ini | Next.js monolith, Supabase, Drizzle; RLS dilewati koneksi `postgres` | `05` |
| 14 | Opsi Hosting | Cloud vs on-premises vs hybrid; keamanan, biaya, perawatan | `05` |
| 15 | Rekomendasi Teknologi | Stabilkan stack saat ini; jangan pindah tanpa evaluasi | `05` |
| 16 | Integrasi API Karyawan | Manfaat, batas, konflik, ketergantungan pada API HR | `05` |
| 17 | Roadmap | Fase 0–4, dependensi, dan hal yang belum boleh dimulai | `06` |
| 18 | Risiko dan Mitigasi | Data denah, peran, scope, migrasi, vendor, kapasitas tim | `06` |
| 19 | Keputusan yang Dibutuhkan | Domain, peran, MVP, hosting, API, RPO/RTO | `01`, `05`, `06` |
| 20 | Ukuran Keberhasilan dan Q&A | Occupancy akurat, riwayat lengkap, laporan tanpa rekap manual | `01`, `02` |

---

## 3. Poin yang Harus Disampaikan

- Aplikasi saat ini **sudah berjalan**, tetapi model datanya belum memisahkan tower, unit, kamar tidur, dan bed.
- Masalah terbesar bukan tampilan, melainkan **kebenaran data dan riwayat**.
- RLS aktif, tetapi koneksi aplikasi memakai role `postgres`; perbaikan otorisasi adalah prioritas Fase 0.
- Migrasi lama tidak boleh diputar ulang; baseline harus dibuat dari skema live.
- React/Vite + Laravel dan hosting on-premises adalah **usulan**, bukan keputusan.
- Integrasi API karyawan bergantung pada ketersediaan API dan pemilik data.
- Biaya, SLA, RPO/RTO, dan kebijakan retensi belum ditetapkan.

---

## 4. Demo atau Bukti yang Disiapkan

1. Dashboard dan daftar mess/room/employee saat ini.
2. Detail mess dan room beserta kapasitas.
3. Contoh data yang menunjukkan satu karyawan hanya punya satu `roomId`.
4. Bukti tidak adanya tabel/riwayat assignment.
5. Diagram alur dan ERD usulan.

Jika demo langsung berisiko, gunakan tangkapan layar dan sebutkan tanggal pengambilan.

---

## 5. Pertanyaan yang Mungkin Muncul

| Pertanyaan | Jawaban singkat |
|---|---|
| Mengapa tidak langsung menambah fitur? | Fitur di atas data yang salah akan memperbesar masalah; Fase 0 dan model inti harus lebih dulu. |
| Apakah harus pindah ke Laravel? | Tidak harus. Itu usulan yang perlu evaluasi; stack saat ini dapat dilanjutkan. |
| Apakah data lama hilang? | Tidak. Rencana migrasi memakai expand–backfill–contract dan arsip. |
| Berapa biayanya? | Belum dapat dijawab tanpa lingkup, hosting, dan vendor yang disetujui. |
| Kapan selesai? | Belum ada tanggal; ukuran fase bersifat relatif sampai tim dan prioritas ditetapkan. |
| Apakah penghuni perlu akun? | Belum diputuskan; termasuk pertanyaan terbuka. |

---

## 6. Catatan Presentasi

- Gunakan bahasa sederhana; jelaskan istilah teknis saat pertama muncul.
- Tandai setiap klaim dengan label kondisi saat ini, usulan, atau perlu konfirmasi.
- Jangan menjanjikan fitur, integrasi, biaya, atau tanggal yang belum disetujui.
- Akhiri dengan keputusan konkret yang diminta, bukan hanya ringkasan.

---

## 7. Tautan

- Konsep: [`docs/01-consep-dan-ringkasan-eksekutif.md`](./01-consep-dan-ringkasan-eksekutif.md)
- PRD: [`docs/02-prd.md`](./02-prd.md)
- Alur: [`docs/03-user-flows.md`](./03-user-flows.md)
- ERD: [`docs/04-erd-proposal.md`](./04-erd-proposal.md)
- Arsitektur: [`docs/05-arsitektur-dan-keputusan-teknologi.md`](./05-arsitektur-dan-keputusan-teknologi.md)
- Roadmap: [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md)
