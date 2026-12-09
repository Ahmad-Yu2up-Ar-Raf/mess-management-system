# 1. Konsep dan Ringkasan Eksekutif

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan manajemen. Isi teknis lengkap ada di [`docs/PRD.md`](./PRD.md) dan [`docs/DATABASE.md`](./DATABASE.md).

> **Label yang dipakai**
> - **Kondisi saat ini (terverifikasi)** — terbukti dari kode dan audit read-only.
> - **Usulan** — rekomendasi yang belum disetujui.
> - **Perlu konfirmasi** — keputusan perusahaan.

---

## 1. Latar Belakang

**Kondisi saat ini (terverifikasi):** PT Four Best Synergy telah memiliki aplikasi DormFlow untuk mengelola `mess`, `rooms`, dan `employes`. Aplikasi berjalan dengan Next.js, Supabase, dan Drizzle ORM. Satu karyawan hanya menyimpan satu `roomId`; tidak ada riwayat perpindahan, kamar tidur, tempat tidur, tanggal masuk/keluar, fasilitas, maintenance, atau integrasi data karyawan.

**Masalah utama:**

1. Istilah “mess” dan “room” belum memisahkan tower/gedung, unit sewaan, kamar tidur, dan tempat tidur.
2. Kapasitas dihitung dari jumlah penghuni per room, bukan dari tempat tidur fisik.
3. Perpindahan dan keluar-masuk penghuni tidak memiliki jejak.
4. Data karyawan berisiko ganda karena input manual.
5. Fasilitas, aturan, jadwal tugas, pimpinan kamar, dan maintenance belum tercatat.
6. Laporan belum dapat menjawab “siapa tinggal di mana, sejak kapan, sampai kapan, dan berapa kapasitas tersisa”.

---

## 2. Konsep yang Diusulkan

**Usulan:** kembangkan DormFlow menjadi sistem manajemen asrama dengan hierarki data yang sesuai kondisi lapangan:

```text
Tower/Gedung → Unit sewaan → Kamar tidur → Tempat tidur → Penghuni (assignment)
```

Empat istilah yang harus dibedakan:

| Istilah | Arti | Catatan |
|---|---|---|
| Tower/gedung | Bangunan tempat unit berada | Contoh: Tower H |
| Unit | Unit apartment yang disewa perusahaan | Sering disebut “mess” sehari-hari |
| Kamar tidur | Ruang tidur di dalam unit | Satu unit umumnya 1–2 kamar (asumsi) |
| Tempat tidur | Slot tidur fisik, termasuk bunk | Satu bed maksimal satu penghuni aktif |

**Asumsi yang perlu dikonfirmasi:** satu unit umumnya maksimal dua kamar tidur; satu kamar tidur maksimal empat penghuni; tempat tidur dapat bertingkat; semua unit berada di dalam tower.

**Cakupan usulan:**

- Master tower, unit, kamar tidur, dan tempat tidur.
- Data karyawan/magang dan riwayat penugasan.
- Assign, transfer, move-out, perpanjangan, dan peringatan jatuh tempo.
- Fasilitas, aturan, jadwal tugas, pimpinan kamar, dan maintenance.
- Impor spreadsheet dengan pratinjau serta integrasi API karyawan (opsional).
- Media Cloudinary, laporan, audit log, dan layout 2D.
- Perbandingan hosting cloud, on-premises, dan hybrid.

**Di luar lingkup:** pembayaran sewa, penggajian, absensi, aplikasi seluler native, dan kebijakan hukum/ketenagakerjaan.

---

## 3. Manfaat yang Diharapkan

- Satu sumber data untuk hunian karyawan dan magang.
- Kapasitas dan occupancy dapat diaudit sampai tingkat tempat tidur.
- Perpindahan dan keluar-masuk memiliki riwayat yang dapat ditelusuri.
- Input ganda berkurang melalui impor dan integrasi.
- Operasional fasilitas dan maintenance lebih tertata.
- Laporan manajemen lebih cepat dan dapat dipercaya.
- Akses data dibatasi berdasarkan peran dan scope.

---

## 4. Ukuran Keberhasilan

| Ukuran | Target awal |
|---|---|
| Assignment aktif dapat ditelusuri ke tempat tidur | 100% |
| Unit aktif tanpa konfigurasi tempat tidur | 0 |
| Perpindahan tanpa riwayat | 0 |
| Duplikat karyawan berdasarkan NIK/external_id | 0 |
| Overbooking tempat tidur | 0 |
| Laporan bulanan | Tersedia tanpa rekap manual |
| Waktu check-in | Turun dibanding proses manual (baseline perlu diukur) |

Angka target di atas adalah **usulan**; baseline dan SLA harus ditetapkan manajemen.

---

## 5. Prinsip Pelaksanaan

1. **Jangan memutar ulang migrasi lama.** Skema live menjadi baseline baru.
2. **Perbaiki otorisasi lebih dulu.** Koneksi database saat ini melewati RLS.
3. **Jangan menebak denah.** Kamar tidur dan tempat tidur harus dikonfirmasi dari lapangan.
4. **Riwayat tidak dihapus.** Data lama diarsipkan, bukan dihapus permanen.
5. **Satu topik, satu sumber kebenaran.** Dokumen bernomor ini adalah ringkasan; dokumen kanonik memuat detail.

---

## 6. Keputusan yang Dibutuhkan Manajemen

1. Apakah hierarki tower → unit → kamar tidur → tempat tidur sesuai kondisi lapangan?
2. Apakah data lama direkonstruksi atau riwayat dimulai saat go-live?
3. Siapa yang berwenang atas assignment, perpindahan, dan penghapusan data?
4. Apakah Admin Area/Admin Unit diperlukan selain Super Admin?
5. Apakah penghuni memiliki akun login?
6. Apakah impor dan integrasi API karyawan masuk MVP?
7. Apakah WhatsApp diperlukan di fase awal?
8. Hosting mana yang dipilih: cloud, on-premises, atau hybrid?
9. Berapa target RPO/RTO dan masa retensi data?

---

## 7. Tautan

- Kebutuhan lengkap: [`docs/PRD.md`](./PRD.md)
- Model data dan ERD: [`docs/DATABASE.md`](./DATABASE.md)
- Alur pengguna: [`docs/03-user-flows.md`](./03-user-flows.md)
- Arsitektur: [`docs/05-arsitektur-dan-keputusan-teknologi.md`](./05-arsitektur-dan-keputusan-teknologi.md)
- Roadmap: [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md)
- Audit: [`docs/reports/analysis/08-audit-dokumentasi-dan-konsep.md`](./reports/analysis/08-audit-dokumentasi-dan-konsep.md)
