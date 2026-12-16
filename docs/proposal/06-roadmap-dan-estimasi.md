# 6. Rencana Pengembangan

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** usulan perencanaan. Bukan komitmen tanggal atau anggaran.
**Tanggal:** 16 Desember 2026.

> Semua perkiraan bersifat **indikatif** dan bergantung pada keputusan serta data yang tersedia.

---

## 1. Prinsip

1. **Benahi fondasi sebelum menambah fitur.** Data dan akses harus benar lebih dulu.
2. **Selesaikan inti penghunian sebelum tampilan canggih.**
3. **Jangan jadikan integrasi atau vendor sebagai syarat pilot.**
4. **Setiap tahap punya hasil yang dapat diuji.**
5. **Fitur yang belum disetujui tetap berstatus usulan.**

---

## 2. Tahapan

| Tahap | Fokus | Hasil utama |
| --- | --- | --- |
| 0 | Fondasi | Akses sesuai peran, data awal, backup teruji, catatan perubahan |
| 1 | Inti penghunian (pilot) | Master mess/unit/kamar/tempat tidur, data penghuni, penempatan, perpindahan, keluar, laporan dasar |
| 2 | Operasional | Fasilitas, aturan, pimpinan kamar, jadwal tugas, pelaporan kerusakan, foto |
| 3 | Pengalaman pengguna | Denah interaktif, papan penempatan, tampilan penghuni |
| 4 | Integrasi dan komunikasi | Sinkronisasi data karyawan, notifikasi WhatsApp, analitik lanjutan |

Tahap 2–4 dikerjakan setelah pilot dievaluasi. Urutan dapat berubah sesuai prioritas manajemen.

---

## 3. Target waktu

**Target yang diberikan (belum disetujui):** pengembangan mulai **21 Desember 2026**, selesai **akhir Januari 2027**.

Dengan rentang sekitar enam minggu, kapasitas tim hanya cukup untuk:

- fondasi dan perbaikan akses;
- inti penghunian dalam skala terbatas;
- laporan dasar;
- uji coba dengan data nyata.

Fitur seperti impor, denah, papan drag-and-drop, WhatsApp, dan integrasi API tidak realistis diselesaikan dalam rentang tersebut.

**Usulan:** jika target akhir Januari dipertahankan, tetapkan sebagai **pilot terbatas**, bukan peluncuran seluruh fitur. Jika tidak, gunakan akhir Januari untuk menyelesaikan fondasi dan lanjutkan pilot pada bulan berikutnya.

Syarat agar target pilot masuk akal:

1. Struktur lokasi, peran, dan kebijakan hunian diputuskan sebelum pengembangan dimulai.
2. Data denah dan daftar penghuni diterima pada minggu pertama.
3. Ada satu pemilik keputusan produk yang dapat memutuskan cepat.
4. Tim tidak dialihkan ke pekerjaan lain.
5. Uji coba dilakukan dengan data nyata sebelum peluncuran.

Jika salah satu syarat tidak terpenuhi, target harus digeser.

---

## 4. Keputusan sebelum mulai

1. Setujui struktur mess → unit → kamar → tempat tidur.
2. Setujui pengguna dan peran minimum untuk pilot.
3. Setujui kebijakan gender dan masa tinggal.
4. Setujui apakah data lama direkonstruksi.
5. Setujui hosting pilot dan pemilik infrastruktur.
6. Setujui cakupan pilot dan target waktu yang realistis.
7. Pastikan kredensial yang pernah terekspos sudah dicabut.

---

## 5. Risiko utama

| Risiko | Dampak | Mitigasi usulan |
| --- | --- | --- |
| Keputusan lambat | Pengerjaan tertahan | Tetapkan pemilik keputusan dan tenggat |
| Data denah tidak lengkap | Data tidak dapat dimigrasikan dengan benar | Survei unit; tandai data tidak jelas untuk ditinjau |
| Lingkup bertambah | Target tidak tercapai | Kunci daftar fitur pilot |
| Tim terbagi | Kapasitas turun | Lindungi alokasi tim |
| Migrasi data gagal | Data hilang atau rusak | Backup, uji restore, dan rencana rollback |
| Integrasi belum tersedia | Fitur tertunda | Keluarkan integrasi dari syarat pilot |
| Vendor belum disetujui | Fitur tertunda | Mulai dari fitur tanpa vendor |

---

## 6. Tautan

- Fitur dan prioritas: [03-fitur.md](03-fitur.md)
- Keamanan dan hosting: [05-hosting-integrasi-keamanan.md](05-hosting-integrasi-keamanan.md)
- Presentasi: [07-outline-presentasi.md](07-outline-presentasi.md)
