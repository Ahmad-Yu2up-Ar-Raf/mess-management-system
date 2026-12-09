# 2. Product Requirements Document (PRD)

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md` untuk latar belakang dan asumsi.

---

## 1. Pemangku Kepentingan (Stakeholders)

| Peran | Kebutuhan utama |
|---|---|
| Manajemen PT Four Best Synergy | Laporan dan pengawasan hunian karyawan/magang, keputusan hosting |
| Admin Sistem | Mengelola data mess, kamar, karyawan, hak akses pengguna |
| Staf Fasilitas / Gudang | Memantau kapasitas kamar, fasilitas, dan kondisi asrama |
| Pimpinan Kamar (Room Leader) | Mengelola jadwal tugas kamar dan aturan hunian harian |
| Karyawan dan Magang (PKL) | Melihat data hunian sendiri dan aturan kamar tempat tinggal |
| Integrasi Sistem | Menghubungkan data karyawan dari API perusahaan ke sistem asrama |

## 2. Peran Pengguna dan Izin (Roles & Permissions)

**Current (verified):** Aplikasi saat ini menggunakan Supabase Auth dengan enkrip `profiles.id = auth.users.id`. Tabel `mess`, `rooms`, `employes` masing-masing merujuk ke `profiles.id` melalui `user_id`. RLS diaktifkan di semua tabel, tetapi koneksi Drizzle menggunakan peran `postgres` sehingga melewati RLS — otorisasi harus dijalankan di lapisan aplikasi (terverifikasi dari `docs/reports/analysis/01-repository-and-code-audit.md`).

**Proposed (peran baru untuk usulan):**

| Peran | Izin |
|---|---|
| Super Admin | Akses penuh ke semua mess, kamar, karyawan, dan pengaturan sistem |
| Admin Cabang / Area | Akses ke mess dan kamar yang ditanggung jawabnya saja |
| Staf Fasilitas | Melihat dan mengelola fasilitas, aturan, dan jadwal tugas kamar |
| Pimpinan Kamar (Room Leader) | Mengelola jadwal tugas kamar yang dipimpinnya, melaporkan kondisi kamar |
| Karyawan / Magang | Melihat data hunian sendiri dan aturan kamar tempat tinggal |
| Integrasi API | Akses terbatas hanya untuk menyinkronkan data karyawan |

**Needs confirmation:** Matriks izin detail (siapa boleh membuat/mengedit/menghapus kamar, siapa boleh menetukan pimpinan kamar) perlu dikonfirmasi oleh manajemen.

## 3. Kebutuhan Fungsional

### 3.1 Manajemen Mess
- Membuat, melihat, mengedit, dan menonaktifkan data mess.
- Melacak kapasitas kamar maksimum per mess dan jumlah kamar yang ada.
- Melihat status kapasitas mess (tersedia / penuh).

### 3.2 Manajemen Kamar
- Membuat, melihat, mengedit, dan menonaktifkan kamar dalam sebuah mess.
- Menetapkan kapasitas kamar (jumlah tempat tidur maksimal).
- Melacak status kamar (tersedia / penuh) berdasarkan jumlah penghuni.
- Melihat daftar karyawan yang ditempatkan di setiap kamar.

### 3.3 Manajemen Karyawan dan Magang (PKL)
- Membuat, melihat, mengedit, dan menonaktifkan data karyawan/magang.
- Menetapkan atau memindahkan karyawan ke kamar.
- **Riwayat penugasan kamar:** mencatat kapan karyawan pindah ke kamar mana, dengan tanggal mulai dan selesai (bukan hanya kamar saat ini).
- **Needs confirmation:** Apakah data karyawan akan diinput manual atau diambil dari API perusahaan.

### 3.4 Fasilitas Kamar
- Mencatat fasilitas yang tersedia di setiap kamar (misalnya: kasur, lemari, pendingin ruang, Wi-Fi, dapur bersama).
- Memperbarui status fasilitas (baik / rusak / diperbaiki).

### 3.5 Aturan Kamar
- Mencatat aturan hunian setiap kamar (misalnya: jam kembali, larangan merokok, kebersihan).
- Menetapkan aturan yang berlaku untuk semua penghuni kamar.

### 3.6 Jadwal Tugas Kamar
- Membuat jadwal tugas kebersihan/penyehatan kamar per hari atau per minggu.
- Menetukan pimpinan kamar (room leader) yang bertanggung jawab atas jadwal ini.
- Melaporkan kondisi kamar oleh pimpinan kamar.

### 3.7 Laporan dan Pengawasan
- Laporan kapasitas mess dan kamar (tersedia vs penuh).
- Laporan distribusi karyawan per kamar dan per mess.
- Laporan status fasilitas dan aturan kamar.

## 4. Kebutuhan Non-Fungsional

- **Keamanan:** Setiap pengguna hanya dapat melihat data miliknya (tenant scoping), kecuali Super Admin.
- **Ketersediaan:** Sistem dapat diakses oleh staf dan karyawan selama jam kerja.
- **Kemudahan penggunaan:** Antarmuka sederhana bagi karyawan dan magang yang tidak terbiasa dengan teknologi.
- **Skalabilitas:** Mendukung pertumbuhan jumlah karyawan dan kamar seiring waktu.
- **Cadangan data:** Cadangan teratur untuk mencegah kehilangan data hunian.

## 5. Aturan Bisnis (Business Rules)

1. Satu karyawan dapat ditempatkan di satu kamar pada satu waktu (current state).
2. Kamar tidak dapat melebihi kapasitas maksimal tempat tidur.
3. Mess tidak dapat melebihi jumlah kamar maksimum yang ditetapkan.
4. Hanya pimpinan kamar yang dapat mengelola jadwal tugas kamar yang dipimpinnya.
5. Setiap penugasan kamar harus memiliki tanggal mulai; tanggal selesai diisi saat karyawan pindah keluar.
6. Data karyawan yang dihapus tidak boleh menghapus riwayat penugasan kamar (soft delete atau pelaporan riwayat).

**Needs confirmation:** Aturan di atas perlu disetujui oleh manajemen sebelum diimplementasikan.

## 6. Kasus Tepi (Edge Cases)

- Karyawan pindah kamar di tengah bulan — riwayat penugasan harus mencatat kedua kamar.
- Kamar dihapus sementara sedang dihuni — sistem harus mencegah atau memindahkan penghuni terlebih dahulu.
- Mess ditandai tidak aktif — kamar dan penghuni dalamnya tidak boleh ditambah baru.
- Data karyawan dari API perusahaan tidak cocok dengan format sistem — diperlukan pemetaan dan validasi.
- Koneksi internet terputus untuk hosting lokal — sistem tetap dapat diakses dalam jaringan lokal.

## 7. Ekslusif (Di Luar Lingkup)

- Implementasi kode atau perubahan basis data dalam tahap dokumentasi ini.
- Detail implementasi integrasi API karyawan (belum dikonfirmasi).
- Aplikasi seluler terpisah.
- Pembayaran atau tagihan hunian (belum disebutkan sebagai kebutuhan).

## 8. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Hosting lokal/on-premensi belum diputusan | Penundaan keputusan infrastruktur | Bandingkan opsi dalam `05-arsitektur-dan-keputusan-teknologi.md` |
| Integrasi API karyawan belum diketahui | Tidak dapat merancang integrasi | Tandai sebagai "Needs confirmation", tunda integrasi |
| RLS diabaikan karena koneksi `postgres` | Potensi akses data lintas pengguna | Terapkan otorisasi di lapisan aplikasi |
| Data pribadi karyawan disimpan | Risiko privasi | Batasi akses, enkripsi data sensitif, ikuti peraturan |

## 9. Pertanyaan Terbuka (Butuh Konfirmasi)

1. Apakah perusahaan menyetujui hosting database lokal/on-premensi, cloud, atau hybrid?
2. Apakah data karyawan akan berasal dari API perusahaan? Jika iya, siapa pemilik API dan format datanya?
3. Siapa yang akan ditetapkan sebagai Super Admin dan Admin Cabang?
4. Apakah riwayat penugasan kamar wajib dicatat sejak awal, atau hanya mulai dari peluncuran sistem baru?
5. Apakah fitur fasilitas kamar, aturan kamar, jadwal tugas, dan pimpinan kamar semua harus ada di fase pertama, atau sebagian dapat ditunda?

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Supabase Auth, `profiles.id = auth.users.id`, tabel merujuk ke `profiles.id` | `src/db/schema.ts`, `docs/reports/analysis/01-...` | **Current (verified)** |
| Koneksi Drizzle menggunakan `postgres`, melewati RLS | `docs/reports/analysis/01-...` | **Current (verified)** |
| Tidak ada riwayat penugasan kamar (hanya satu `roomId`) | `src/db/schema.ts`, `src/db/relations.ts` | **Current (verified)** |
| Fasilitas kamar, aturan, jadwal tugas, pimpinan kamar belum ada | Audit kode | **Current (verified)** |
| Semua kebutuhan, aturan, dan izin di atas | Usulan | **Proposed** |
| Integrasi API karyawan, pilihan hosting, matriks izin | `docs/TASK.md` | **Needs confirmation** |
