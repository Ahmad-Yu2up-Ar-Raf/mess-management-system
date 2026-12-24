# 3. Fitur yang Diusulkan

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** proposal internal. Belum disetujui dan belum dijadwalkan.
**Tanggal:** 16 Desember 2026.

> Prioritas: **Wajib** = dibutuhkan agar sistem dapat dipakai; **Sebaiknya** = penting tetapi dapat menyusul; **Opsional** = bergantung kebutuhan dan persetujuan.

---

## Ringkasan prioritas

| Kelompok | Fitur | Prioritas |
| --- | --- | --- |
| Penghunian | Master mess, unit, kamar, tempat tidur | Wajib |
| Penghunian | Data karyawan dan magang | Wajib |
| Penghunian | Penempatan, perpindahan, dan keluar | Wajib |
| Pemantauan | Dasbor hunian dan kapasitas | Wajib |
| Pemantauan | Laporan hunian dan riwayat | Wajib |
| Operasional | Fasilitas dan aturan hunian | Sebaiknya |
| Operasional | Pimpinan kamar dan jadwal tugas | Sebaiknya |
| Operasional | Pelaporan kerusakan dan perbaikan | Sebaiknya |
| Alat bantu | Impor spreadsheet | Sebaiknya |
| Alat bantu | Denah interaktif | Sebaiknya |
| Alat bantu | Papan penempatan drag-and-drop | Sebaiknya |
| Alat bantu | Galeri foto aset | Sebaiknya |
| Opsional | Notifikasi Email via Resend | Opsional |

---

## A. Pengelolaan penghunian

### A1. Master mess, unit, kamar, dan tempat tidur

**Kebutuhan:** pengelola harus mencatat lokasi secara berjenjang agar kapasitas dihitung dari tempat tidur fisik.

**Yang dilakukan sistem:**
- Mencatat mess/gedung, unit, kamar, dan tempat tidur.
- Menandai tempat tidur yang tidak dapat dipakai (misalnya rusak).
- Menghitung kapasitas unit dan kamar dari tempat tidur aktif.
- Menyimpan masa sewa unit bila diperlukan.

**Hasil:** kapasitas muncul otomatis; tempat tidur yang dinonaktifkan tidak dapat ditempati.

### A2. Data karyawan dan magang

**Kebutuhan:** satu daftar penghuni yang konsisten, tanpa duplikat, dan siap ditempatkan.

**Yang dilakukan sistem:**
- Mencatat identitas, status kerja, tanggal masuk, dan tanggal selesai.
- Memeriksa duplikat berdasarkan NIK atau ID karyawan.
- Menyimpan data yang sudah selesai sebagai riwayat, bukan menghapusnya.
- Membatasi data pribadi sesuai peran pengguna.

**Hasil:** data penghuni dapat dicari dan difilter; duplikat ditolak dengan pesan yang jelas.

### A3. Penempatan, perpindahan, dan keluar

**Kebutuhan:** menempatkan penghuni ke tempat tidur tertentu, memindahkannya, dan mencatat keluarnya tanpa kehilangan riwayat.

**Yang dilakukan sistem:**
- Menempatkan penghuni pada tempat tidur yang tersedia.
- Menolak penempatan ganda pada satu tempat tidur atau satu penghuni.
- Menutup penempatan lama dan membuat penempatan baru saat pindah.
- Menampilkan penghuni yang mendekati atau melewati tanggal keluar.
- Menyimpan alasan perpindahan dan keluarnya.

**Hasil:** sistem dapat menjawab siapa, di mana, sejak kapan, dan sampai kapan.

---

## B. Pemantauan dan laporan

### B1. Dasbor hunian dan kapasitas

**Kebutuhan:** manajemen dan admin perlu melihat kondisi hunian tanpa membuka satu per satu.

**Yang dilakukan sistem:**
- Menampilkan jumlah tempat tidur, terisi, dan kosong per mess dan unit.
- Menampilkan penghuni yang akan keluar.
- Menampilkan laporan kerusakan yang belum selesai.

**Hasil:** kondisi hunian terlihat dalam satu tampilan.

### B2. Laporan hunian dan riwayat

**Kebutuhan:** laporan yang dapat dipertanggungjawabkan dan riwayat yang dapat ditelusuri.

**Yang dilakukan sistem:**
- Menyusun laporan hunian per mess, unit, kamar, dan tempat tidur.
- Menyediakan riwayat penempatan per penghuni.
- Mencatat perubahan penting: siapa, kapan, dan apa yang berubah.
- Mengekspor laporan sesuai izin pengguna.

**Hasil:** laporan bulanan tersedia tanpa rekap manual; audit dapat dilakukan.

---

## C. Operasional mess

### C1. Fasilitas dan aturan hunian

**Kebutuhan:** penghuni dan pengelola perlu tahu fasilitas apa yang tersedia dan aturan apa yang berlaku.

**Yang dilakukan sistem:**
- Mencatat fasilitas per unit, kamar, atau tempat tidur beserta kondisinya.
- Mencatat aturan hunian dengan masa berlaku.
- Menyimpan aturan lama sebagai riwayat.

**Hasil:** informasi fasilitas dan aturan konsisten untuk setiap lokasi.

### C2. Pimpinan kamar dan jadwal tugas

**Kebutuhan:** setiap kamar membutuhkan penanggung jawab harian dan pembagian tugas yang jelas.

**Yang dilakukan sistem:**
- Menunjuk pimpinan kamar dari penghuni aktif.
- Mencatat masa jabatan.
- Menyusun jadwal tugas kebersihan atau tanggung jawab lain.
- Menandai tugas yang sudah selesai.

**Hasil:** tanggung jawab kamar jelas dan tidak bergantung pada pesan pribadi.

### C3. Pelaporan kerusakan dan perbaikan

**Kebutuhan:** penghuni dan staf perlu melaporkan kerusakan, dan staf fasilitas perlu melacak pekerjaan sampai selesai.

**Yang dilakukan sistem:**
- Membuat laporan dengan lokasi, deskripsi, prioritas, dan foto.
- Mengubah status: baru → dikerjakan → ditunda → selesai.
- Menyimpan riwayat dan penyelesaian.

**Hasil:** setiap kerusakan memiliki status dan jejak penyelesaian.

---

## D. Alat bantu

### D1. Impor spreadsheet

**Kebutuhan:** data awal dan pembaruan berkala sering berbentuk spreadsheet; input satu per satu lambat dan rawan salah.

**Yang dilakukan sistem:**
- Mengunggah CSV atau XLSX.
- Memetakan kolom dan memvalidasi isi.
- Menampilkan pratinjau data valid, tidak valid, dan konflik.
- Menyimpan hanya data yang disetujui dan membuat laporan kesalahan.

**Hasil:** data awal masuk lebih cepat tanpa menggandakan data saat impor diulang.

### D2. Denah interaktif

**Kebutuhan:** admin dan penghuni perlu melihat susunan kamar dan tempat tidur secara visual.

**Yang dilakukan sistem:**
- Menampilkan denah unit dengan kamar dan tempat tidur.
- Memakai template denah yang dapat dipakai ulang untuk tipe unit yang sama.
- Menyediakan tampilan daftar sebagai alternatif.

**Hasil:** pemilihan tempat tidur lebih mudah dipahami; data tetap akurat karena denah hanya representasi.

### D3. Papan penempatan drag-and-drop

**Kebutuhan:** admin ingin menempatkan banyak penghuni dengan cepat.

**Yang dilakukan sistem:**
- Menampilkan daftar penghuni belum ditempatkan dan tempat tidur tersedia.
- Memungkinkan penempatan dengan seret-lepas atau tombol biasa.
- Meminta konfirmasi sebelum data disimpan.

**Hasil:** penempatan lebih cepat, tetap dapat dilakukan dengan keyboard, dan tidak ada data tersimpan tanpa konfirmasi.

### D4. Galeri foto aset

**Kebutuhan:** kondisi unit, fasilitas, dan kerusakan lebih mudah dijelaskan dengan foto.

**Yang dilakukan sistem:**
- Mengunggah foto dan menautkannya ke unit, kamar, tempat tidur, atau laporan kerusakan.
- Membatasi jenis dan ukuran berkas.
- Menghapus foto sesuai izin dan mencatat jejaknya.

**Hasil:** kondisi aset terdokumentasi dan mudah ditinjau.

---

## E. Opsional

### E1. Notifikasi Email via Resend

**Kebutuhan:** penghuni dan pengelola perlu menerima pengingat penting melalui email tanpa membuka aplikasi setiap hari.

**Yang dilakukan sistem:**
- Mengirim pengingat tanggal keluar, jadwal tugas, atau status perbaikan melalui email transaksional.
- Memakai Resend sebagai layanan pengiriman email, bukan penyedia kotak masuk umum.
- Mengautentikasi domain pengirim (DKIM/SPF) sebelum mengirim dari domain sendiri.
- Menyediakan pilihan berhenti berlangganan (opt-out).
- Kredensial API Resend disimpan di sisi server, tidak sampai ke browser.

**Catatan:** Notifikasi dalam aplikasi tidak diganti otomatis oleh email. Email pemasaran/broadcast di luar cakupan kecuali disetujui secara eksplisit. Untuk tahap awal, alternatif yang lebih murah adalah notifikasi di dalam aplikasi. Ketentuan penyedia, biaya, kuota gratis, dan dasar pemrosesan data dicatat pada `08-pertanyaan-konfirmasi.md`.

---

## Dokumen terkait

- `01-ringkasan-eksekutif.pdf` — latar belakang dan ringkasan usulan
- `02-peran-dan-alur.pdf` — pengguna dan alur kerja
- `04-model-data.pdf` — konsep data
- `06-roadmap-dan-estimasi.pdf` — rencana pengembangan
- `08-pertanyaan-konfirmasi.pdf` — pertanyaan, asumsi, dan keputusan terbuka
