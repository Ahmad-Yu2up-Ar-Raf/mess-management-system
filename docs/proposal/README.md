# Proposal Sistem Manajemen Mess dan Penghuni

**PT Four Best Synergy**
**Status:** proposal internal. Belum disetujui, belum dianggarkan, dan belum dijadwalkan.
**Tanggal:** 16 Desember 2026.

> Dokumen ini menjelaskan **gagasan**, **alasan**, dan **keputusan yang masih terbuka**. Dokumen ini bukan kontrak, bukan jadwal resmi, dan bukan izin untuk mulai membangun.

---

## 1. Latar belakang singkat

PT Four Best Synergy menyediakan mess sebagai tempat tinggal bagi karyawan dan peserta magang/PKL. Mess tersebar di beberapa lokasi, terdiri dari unit dan kamar, dan dihuni secara bergantian mengikuti kebutuhan operasional.

Berdasarkan informasi dari pihak internal, perusahaan **belum memiliki aplikasi** untuk mengelola dan memantau mess beserta karyawan yang menempatinya. Pencatatan masih dilakukan melalui spreadsheet, pesan chat, dan catatan manual pengelola. Informasi ini belum diverifikasi secara independen dan perlu dikonfirmasi.

Akibatnya, pertanyaan sehari-hari sulit dijawab dengan cepat: siapa tinggal di mana, berapa kapasitas yang tersisa, sejak kapan seseorang menempati tempat tidur, kapan ia harus keluar, dan kerusakan apa yang belum diperbaiki.

---

## 2. Apa yang diusulkan

Satu sistem terpadu berbasis web untuk **mengelola dan memantau mess dan penghuninya**, dengan konsep sederhana:

```text
Mess (gedung/lokasi) → Unit → Kamar → Tempat tidur → Penghuni
```

Setiap penempatan memiliki tanggal mulai, rencana keluar, dan riwayat. Kapasitas dihitung dari tempat tidur yang benar-benar tersedia. Perpindahan dan keluarnya dicatat, bukan menimpa data lama.

---

## 3. Cara membaca

| Urutan | Dokumen | Isi |
| --- | --- | --- |
| 1 | [01-ringkasan-eksekutif.md](01-ringkasan-eksekutif.md) | Latar belakang, masalah, usulan, manfaat, ruang lingkup |
| 2 | [02-peran-dan-alur.md](02-peran-dan-alur.md) | Siapa yang memakai sistem dan bagaimana alur kerjanya |
| 3 | [03-fitur.md](03-fitur.md) | Fitur utama dan manfaatnya bagi operasional |
| 4 | [04-model-data.md](04-model-data.md) | Konsep data dalam bahasa sederhana |
| 5 | [05-hosting-integrasi-keamanan.md](05-hosting-integrasi-keamanan.md) | Pertimbangan keamanan, hosting, dan integrasi |
| 6 | [06-roadmap-dan-estimasi.md](06-roadmap-dan-estimasi.md) | Tahapan, target waktu, dan keputusan yang dibutuhkan |
| 7 | [07-outline-presentasi.md](07-outline-presentasi.md) | Susunan presentasi untuk manajemen |

Rincian teknis untuk pengembang dan agen AI ada di [`docs/context/`](../context/README.md). Dokumen tersebut berbahasa Inggris dan bukan izin untuk membangun fitur yang belum disetujui.

---

## 4. Ringkasan satu paragraf

Perusahaan belum memiliki sistem yang menyatukan data mess, kapasitas, penghuni, dan riwayat penempatan. Usulan ini menyediakan satu sumber data untuk menjawab siapa tinggal di mana, sejak kapan, sampai kapan, dan berapa tempat tidur yang tersisa; sekaligus menertibkan fasilitas, aturan hunian, jadwal tugas, dan pelaporan kerusakan. Prioritas awal adalah kebenaran data dan riwayat penempatan; fitur tampilan dan integrasi menyusul setelah fondasi terbukti.

---

## 5. Batasan dokumen

- Proposal ini **bukan** persetujuan anggaran, jadwal, atau vendor.
- Daftar fitur **bukan** komitmen rilis. Prioritas akhir ditetapkan manajemen.
- Estimasi waktu **bukan** tanggal serah-terima.
- Perbandingan hosting **bukan** rekomendasi pengadaan.
- Setiap keputusan yang belum diambil ditandai **perlu konfirmasi**.
- Dokumen ini tidak memuat kredensial. Jika kredensial pernah dibagikan di luar repositori, kredensial tersebut harus dicabut dan diganti.
