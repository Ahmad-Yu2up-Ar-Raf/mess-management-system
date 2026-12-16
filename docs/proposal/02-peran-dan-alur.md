# 2. Pengguna dan Alur Kerja

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** proposal internal. Belum disetujui.
**Tanggal:** 16 Desember 2026.

---

## 1. Siapa yang memakai sistem

| Pengguna | Peran utama | Yang dibutuhkan |
| --- | --- | --- |
| Manajemen | Melihat kondisi hunian dan mengambil keputusan | Laporan kapasitas, hunian, dan penghuni yang akan keluar |
| Admin Operasional | Mengelola data mess dan penempatan | Menambah unit, kamar, tempat tidur, dan menempatkan penghuni |
| Staf Mess/Fasilitas | Menjaga kondisi mess | Mencatat fasilitas, menerima laporan kerusakan, memperbarui status perbaikan |
| Pimpinan Kamar | Mengatur kehidupan kamar | Menyusun jadwal tugas dan melaporkan kondisi kamar |
| Penghuni | Menggunakan fasilitas mess | Melihat lokasi hunian, aturan, jadwal, dan melaporkan kerusakan |
| Auditor | Memeriksa kepatuhan | Melihat data dan riwayat tanpa mengubah |

**Perlu konfirmasi:** apakah penghuni memiliki akun sendiri, atau informasi cukup disampaikan melalui pimpinan kamar dan pengelola.

---

## 2. Alur utama

### 2.1 Penempatan penghuni baru

1. Admin membuka daftar karyawan/magang yang belum ditempatkan.
2. Admin memilih mess, unit, kamar, dan tempat tidur yang kosong.
3. Admin mengisi tanggal mulai dan rencana tanggal keluar (opsional).
4. Sistem memeriksa apakah tempat tidur masih tersedia dan penghuni belum punya penempatan aktif.
5. Admin mengonfirmasi; penempatan aktif tercatat dan kapasitas berkurang satu.

**Hasil:** penghuni muncul di data kamar, riwayat penempatan dimulai, dan laporan hunian langsung berubah.

### 2.2 Perpindahan

1. Admin memilih penghuni dan melihat penempatan aktifnya.
2. Admin memilih tempat tidur tujuan dan tanggal berlaku.
3. Sistem memeriksa ketersediaan tempat tidur tujuan.
4. Admin mengonfirmasi; penempatan lama ditutup, penempatan baru dibuat.
5. Riwayat mencatat perpindahan dari tempat tidur lama ke tempat tidur baru.

**Hasil:** tidak ada data yang hilang; kedua lokasi memiliki jejak riwayat.

### 2.3 Keluar dan perpanjangan

1. Sistem menampilkan penghuni yang sudah melewati atau mendekati tanggal rencana keluar.
2. Admin meninjau: memperpanjang, memindahkan, atau mengeluarkan.
3. Untuk keluar, admin mengisi tanggal dan alasan.
4. Tempat tidur kembali tersedia; riwayat tetap tersimpan.

**Aturan:** sistem tidak mengeluarkan penghuni secara otomatis. Keputusan tetap di tangan admin.

### 2.4 Pelaporan kerusakan

1. Penghuni atau staf menemukan kerusakan.
2. Laporan dibuat dengan lokasi, deskripsi, prioritas, dan foto bila ada.
3. Staf fasilitas mengambil laporan dan memperbarui status.
4. Setelah selesai, hasil perbaikan dicatat dan riwayatnya tersimpan.

**Hasil:** setiap kerusakan memiliki nomor, pelapor, status, dan jejak penyelesaian.

### 2.5 Impor data awal

1. Admin mengunggah berkas spreadsheet.
2. Sistem memetakan kolom dan memeriksa kesalahan serta duplikat.
3. Admin melihat pratinjau: data valid, tidak valid, dan konflik.
4. Admin menyetujui; hanya data valid yang disimpan.
5. Laporan kesalahan dapat diunduh dan diperbaiki.

**Aturan:** impor hanya untuk data master, bukan untuk membuat penempatan.

---

## 3. Aturan inti

1. Satu penghuni hanya boleh memiliki **satu penempatan aktif**.
2. Satu tempat tidur hanya boleh dihuni **satu penghuni aktif**.
3. Perpindahan menutup penempatan lama dan membuat penempatan baru dalam satu proses.
4. Keluar menutup penempatan; data tidak dihapus.
5. Kapasitas dihitung dari tempat tidur aktif, bukan dari angka yang diketik manual.
6. Setiap perubahan penting dicatat: siapa, kapan, dan apa yang berubah.
7. Penghuni hanya dapat melihat data dirinya sendiri.

---

## 4. Pertanyaan yang masih terbuka

- Apakah kebijakan gender berlaku per mess, per unit, atau per kamar?
- Berapa lama masa tinggal maksimum, dan siapa yang boleh menyetujui pengecualian?
- Apakah pimpinan kamar ditunjuk admin atau dipilih penghuni?
- Apakah jadwal tugas wajib atau opsional?
- Apakah data lama direkonstruksi, atau riwayat dimulai saat sistem diluncurkan?
- Apakah penghuni perlu akun aplikasi?

---

## 5. Tautan

- Fitur: [03-fitur.md](03-fitur.md)
- Konsep data: [04-model-data.md](04-model-data.md)
- Rencana pengembangan: [06-roadmap-dan-estimasi.md](06-roadmap-dan-estimasi.md)
