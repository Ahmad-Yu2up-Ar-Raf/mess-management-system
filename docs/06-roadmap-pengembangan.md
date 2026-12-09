# 6. Roadmap Pengembangan

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md`, `02-prd.md`, `03-user-flows.md`, `04-erd-proposal.md`, dan `05-arsitektur-dan-keputusan-teknologi.md`.

---

## Convensi Status

- **Current (verified):** Terbukti dari repositori saat ini.
- **Proposed:** Usulan yang perlu disetujui sebelum diimplementasikan.
- **Needs confirmation:** Memerlukan keputusan pemangku kepentingan.

---

## 1. Fasa 1 — Fondasi dan Perbaikan Data Inisial

**Tujuan:** Memastikan data hunian yang ada terstruktur dengan baik dan menyediakan fitur inti manajemen mess, kamar, dan karyawan.

**Prioritas:** Tinggi

**Tugas utama (Proposed):**
- Menambahkan fitur manajemen fasilitas kamar (`ROOM_FACILITIES`).
- Menambahkan fitur aturan kamar (`ROOM_RULES`).
- Memperbaiki otorisasi agar setiap mutasi data difilter oleh `user_id` (saat ini koneksi Drizzle menggunakan `postgres` dan melewati RLS — temuan keamanan yang sudah tercatat).
- Menambahkan indeks basis data untuk kolom yang sering difilter (`user_id`, `mees_id`, `room_id`, `status`, `status_capacity`) untuk mencegah penurunan performa saat data bertambah.

**Dependensi:**
- Keputusan hosting basis data (cloud vs on-premises) harus ditetapkan sebelum perubahan basis data besar.
- Persetujuan manajemen atas perbaikan otorisasi.

**Pertimbangan migrasi:**
- Tidak ada perubahan skema besar di fasa ini; hanya tambahan tabel dan indeks.
- Migrasi basis data saat ini telah terjadi drift (`0000_heavy_thanos.sql` dan `0001_confused_kabuki.sql` membuat tabel `beds` yang tidak ada secara live). Perlu dokumentasi ulang dasar migrasi sebelum menambahkan migrasi baru.

**Hasil yang dapat diterima (acceptance):**
- Admin dapat menambah/mengedit fasilitas dan aturan kamar.
- Setiap aksi membuat/mengedit/menghapus data difilter oleh pemilik data (`user_id`).
- Tidak ada penurunan performa yang terasa saat daftar kamar/karyawan ditampilkan.

---

## 2. Fasa 2 — Riwayat Penugasan Kamar dan Pimpinan Kamar

**Tujuan:** Mencatat riwayat pindah kamar karyawan dan menempatkan pimpinan kamar (room leader) untuk setiap kamar.

**Prioritas:** Tinggi

**Tugas utama (Proposed):**
- Membuat tabel `ROOM_ASSIGNMENT_HISTORY` untuk mencatat tanggal mulai, selesai, dan alasan pindah kamar.
- Menyimpan kamar saat ini tetap di `EMPLOYES.room_id` untuk akses cepat, sementara riwayat lengkap ada di tabel baru.
- Membuat tabel `ROOM_LEADERS` untuk menunjuk pimpinan kamar dengan masa jabatan.
- Antarmuka untuk admin memindahkan karyawan antar kamar dengan otomatis mencatat riwayat.

**Dependensi:**
- Fasa 1 harus selesai (dasar data kamar dan karyawan sudah stabil).
- Keputusan siapa yang berwenang menunjuk pimpinan kamar.

**Pertimbangan migrasi:**
- Data karyawan yang sudah memiliki `room_id` perlu dicatat sebagai entri awal di `ROOM_ASSIGNMENT_HISTORY` (migrasi satu kali).

**Hasil yang dapat diterima:**
- Setiap pindah kamar memiliki catatan riwayat yang dapat ditelusuri.
- Setiap kamar dapat memiliki satu pimpinan kamar dengan masa jabatan tercatat.
- Admin dapat melihat riwayat penempatan karyawan.

---

## 3. Fasa 3 — Jadwal Tugas Kamar dan Laporan

**Tujuan:** Membantu pimpinan kamar mengelola tugas kebersihan harian dan memberikan laporan pengawasan kepada manajemen.

**Prioritas:** Menengah

**Tugas utama (Proposed):**
- Membuat tabel `ROOM_DUTY_SCHEDULES` untuk jadwal tugas kamar.
- Antarmuka bagi pimpinan kamar untuk membuat dan memantau jadwal tugas.
- Laporan kapasitas mess dan kamar, distribusi karyawan per kamar/mess, dan status fasilitas.

**Dependensi:**
- Fasa 2 harus selesai (peran pimpinan kamar sudah ada).
- Peran pimpinan kamar harus ditetapkan dalam sistem.

**Pertimbangan migrasi:**
- Tidak ada perubahan skema yang merusak data lama; hanya penambahan tabel.

**Hasil yang dapat diterima:**
- Pimpinan kamar dapat membuat dan melihat jadwal tugas kamar.
- Manajemen dapat melihat laporan kapasitas dan distribusi hunian.

---

## 4. Fasa 4 — Integrasi API Karyawan Perusahaan (Opsional)

**Tujuan:** Menyinkronkan data karyawan dari API perusahaan agar tidak perlu input manual.

**Prioritas:** Rendah (tergantung pada ketersediaan API)

**Tugas utama (Proposed):**
- Membuat layanan sinkronisasi yang mengambil data karyawan dari API perusahaan.
- Memetakan data dari format API ke skema sistem asrama.
- Antarmuka admin untuk meninjau dan menyetujui data yang disinkronkan sebelum digunakan.

**Dependensi:**
- Perusahaan harus menyediakan API karyawan dan format data yang diketahui.
- Keputusan keamanan mengenai siapa yang dapat mengakses API.

**Pertimbangan migrasi:**
- Tidak ada perubahan basis data yang merusak; hanya penambahan logika sinkronisasi.

**Hasil yang dapat diterima:**
- Data karyawan dapat diimpor dari API perusahaan.
- Admin dapat meninjau data yang diimpor sebelum ditetapkan ke kamar.

---

## 5. Fasa 5 — Evaluasi Hosting dan Skalabilitas (Opsional)

**Tujuan:** Mengevaluasi dan mungkin memindahkan basis data ke hosting on-premises atau hybrid sesuai keputusan perusahaan.

**Prioritas:** Tergantung pada keputusan manajemen

**Tugas utama (Proposed):**
- Evaluasi teknis untuk pemindahan basis data ke PostgreSQL on-premises.
- Evaluasi ulang solusi autentikasi jika beralih keluar dari Supabase.
- Pengujian cadangan dan pemulihan data di lingkungan on-premises.

**Dependensi:**
- Keputusan manajemen mengenai opsi hosting.
- Ketersediaan tim IT untuk mengelola infrastruktur on-premises.

**Pertimbangan migrasi:**
- Pemindahan basis data memerlukan perencanaan henti dan pemulihan data yang hati-hati.
- Autentikasi mungkin perlu dirancang ulang.

**Hasil yang dapat diterima:**
- Keputusan hosting diterapkan sesuai kebutuhan perusahaan.
- Sistem tetap berfungsi setelah pemindahan infrastruktur.

---

## 6. Risiko Roadmap

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Keputusan hosting belum ditetapkan | Penundaan perubahan basis data | Dokusikan opsi dalam `05-arsitektur-dan-keputusan-teknologi.md`, ajukan keputusan manajemen |
| Integrasi API karyawan tidak tersedia | Fasa 4 tidak dapat dilanjutkan | Tandai sebagai opsional, lanjutkan fasa lain |
| Drift migrasi basis data | Migrasi baru bisa gagal atau membuat data rusak | Dokumentasi ulang dasar migrasi sebelum menambahkan migrasi baru |
| Otorisasi saat ini melewati RLS | Potensi akses data lintas pengguna | Terapkan otorisasi di lapisan aplikasi secepat mungkin |
| Tim IT tidak memiliki kemampuan mengelola on-premises | Hosting on-premises gagal dioperasikan | Pertimbangkan cloud atau hybrid sebagai alternatif |

---

## 7. Urutan yang Disarankan

1. Fasa 1 (fondasi dan perbaikan data) — segera, setelah persetujuan manajemen.
2. Fasa 2 (riwayat penugasan dan pimpinan kamar) — setelah fasa 1 stabil.
3. Fasa 3 (jadwal tugas dan laporan) — setelah fasa 2 stabil.
4. Fasa 4 (integrasi API karyawan) — jika API perusahaan tersedia dan disetujui.
5. Fasa 5 (evaluasi hosting) — sesuai keputusan manajemen mengenai on-premises.

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Skema saat ini dan drift migrasi | `docs/reports/analysis/01-...`, `02-...` | **Current (verified)** |
| Koneksi Drizzle pakai `postgres`, melewati RLS | `docs/reports/analysis/01-...` | **Current (verified)** |
| Semua fasa dan tugas di atas | Usulan | **Proposed** |
| Keputusan hosting, integrasi API, autentikasi | `docs/TASK.md` | **Needs confirmation** |
