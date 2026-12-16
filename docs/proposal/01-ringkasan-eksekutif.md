# 1. Latar Belakang dan Ringkasan Usulan

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** proposal internal. Belum disetujui, belum dianggarkan, dan belum dijadwalkan.
**Tanggal:** 16 Desember 2026.

---

## 1. Latar belakang

PT Four Best Synergy menyediakan mess sebagai tempat tinggal bagi karyawan dan peserta magang/PKL. Mess tersebar di beberapa lokasi, terdiri dari unit dan kamar, dan dihuni secara bergantian mengikuti kebutuhan operasional.

Berdasarkan informasi dari pihak internal, perusahaan **belum memiliki aplikasi** untuk mengelola dan memantau mess beserta karyawan yang menempatinya. Pencatatan dilakukan melalui spreadsheet, pesan chat, dan catatan manual masing-masing pengelola. Informasi ini belum diverifikasi secara independen dan perlu dikonfirmasi.

Kondisi ini masih dapat ditangani saat jumlah mess dan penghuni sedikit. Namun semakin banyak lokasi, unit, dan orang yang keluar-masuk, semakin sulit memastikan data tetap akurat.

---

## 2. Masalah utama

| Masalah | Dampak bagi operasional |
| --- | --- |
| Data tersebar di beberapa berkas dan chat | Setiap pengelola bisa memegang versi data yang berbeda |
| Tidak ada riwayat penempatan | Perpindahan menghapus jejak; sulit menjawab "siapa di mana sejak kapan" |
| Kapasitas tidak dihitung dari tempat tidur fisik | Hunian bisa tampak tersedia padahal penuh, atau sebaliknya |
| Tidak ada pengingat tanggal keluar | Penghuni yang seharusnya keluar tidak terpantau |
| Fasilitas, aturan, dan kerusakan tidak tercatat | Pekerjaan harian bergantung pada ingatan dan pesan pribadi |
| Laporan disusun manual | Lambat, rawan salah, dan sulit dipertanggungjawabkan |

---

## 3. Usulan

Satu sistem terpadu berbasis web untuk mengelola dan memantau mess dan penghuninya, dengan konsep sederhana:

```text
Mess (gedung/lokasi)
  └── Unit
        └── Kamar
              └── Tempat tidur
                    └── Penghuni (dengan riwayat penempatan)
```

Yang membedakan dari pencatatan manual:

1. **Satu sumber data.** Semua lokasi, penghuni, dan penempatan tercatat di tempat yang sama.
2. **Kapasitas nyata.** Kapasitas dihitung dari tempat tidur yang aktif, bukan perkiraan.
3. **Riwayat terjaga.** Perpindahan dan keluarnya dicatat sebagai riwayat, bukan menimpa data lama.
4. **Operasional tertib.** Fasilitas, aturan hunian, pimpinan kamar, jadwal tugas, dan laporan kerusakan punya tempat resmi.
5. **Laporan siap pakai.** Manajemen dapat melihat hunian dan kapasitas tanpa rekap manual.

---

## 4. Tujuan

1. Menyediakan satu sumber data untuk lokasi mess, kapasitas, dan penghuni.
2. Menjawab dengan cepat: siapa tinggal di mana, sejak kapan, sampai kapan, dan berapa tempat tidur tersisa.
3. Menjaga riwayat perpindahan dan keluarnya tanpa menghapus data.
4. Menertibkan operasional fasilitas, aturan hunian, jadwal tugas, dan perbaikan.
5. Menyediakan laporan yang dapat dipertanggungjawabkan kepada manajemen.
6. Mengurangi input ganda melalui impor data dan integrasi opsional.

---

## 5. Manfaat yang diharapkan

| Manfaat | Penjelasan |
| --- | --- |
| Keputusan lebih cepat | Hunian dan kapasitas terlihat per mess, unit, kamar, dan tempat tidur |
| Risiko penempatan ganda turun | Satu tempat tidur hanya dapat dihuni satu penghuni aktif |
| Riwayat penempatan jelas | Setiap perpindahan dan keluarnya memiliki tanggal dan alasan |
| Pekerjaan harian lebih tertib | Fasilitas, aturan, jadwal tugas, dan perbaikan tercatat |
| Data penghuni lebih konsisten | Impor tervalidasi dan integrasi opsional mengurangi input ganda |
| Laporan lebih dipercaya | Angka dihitung dari data aktif, bukan rekap manual |

Manfaat di atas adalah **usulan** dan belum diukur. Baseline operasional saat ini perlu diukur sebelum target penurunan waktu atau biaya ditetapkan.

---

## 6. Ruang lingkup

### Termasuk dalam usulan

- Master mess, unit, kamar, dan tempat tidur.
- Data karyawan dan magang yang menempati mess.
- Penempatan, perpindahan, keluar, dan perpanjangan.
- Pemantauan kapasitas dan laporan hunian.
- Fasilitas, aturan hunian, pimpinan kamar, dan jadwal tugas.
- Pelaporan kerusakan dan pelacakan perbaikan.
- Impor data awal, denah interaktif, dan galeri foto.
- Notifikasi WhatsApp sebagai opsi.

### Tidak termasuk

- Pembayaran sewa atau tagihan penghuni.
- Penggajian, absensi, dan biometrik.
- Aplikasi seluler native.
- Akuntansi dan pelaporan keuangan.
- Rekrutmen dan penilaian kinerja.
- Penggantian sistem HR perusahaan.

---

## 7. Ukuran keberhasilan

Target berikut adalah **usulan**; angka final dan baseline **perlu konfirmasi**.

| Ukuran | Target usulan |
| --- | --- |
| Penempatan aktif dapat ditelusuri sampai tempat tidur | 100% |
| Perpindahan tanpa riwayat | 0 |
| Penempatan ganda pada satu tempat tidur | 0 |
| Unit aktif tanpa konfigurasi tempat tidur | 0 |
| Laporan hunian bulanan | Tersedia tanpa rekap manual |
| Waktu proses check-in | Turun dibanding proses manual |

---

## 8. Keputusan yang diminta

1. Menyetujui arah pengembangan sistem manajemen mess dan penghuni.
2. Menetapkan struktur lokasi: mess → unit → kamar → tempat tidur.
3. Menetapkan kebijakan hunian: gender, masa tinggal, dan perpanjangan.
4. Menetapkan siapa pengguna sistem dan siapa pemilik keputusan produk.
5. Menetapkan cakupan pilot dan urutan prioritas.
6. Menetapkan pilihan hosting dan pemilik infrastruktur.
7. Menetapkan apakah integrasi data karyawan dan WhatsApp termasuk prioritas.
8. Menyediakan data denah unit dan daftar penghuni untuk validasi.

---

## 9. Tautan

- Pengguna dan alur: [02-peran-dan-alur.md](02-peran-dan-alur.md)
- Fitur: [03-fitur.md](03-fitur.md)
- Konsep data: [04-model-data.md](04-model-data.md)
- Keamanan dan hosting: [05-hosting-integrasi-keamanan.md](05-hosting-integrasi-keamanan.md)
- Rencana pengembangan: [06-roadmap-dan-estimasi.md](06-roadmap-dan-estimasi.md)
- Presentasi: [07-outline-presentasi.md](07-outline-presentasi.md)
