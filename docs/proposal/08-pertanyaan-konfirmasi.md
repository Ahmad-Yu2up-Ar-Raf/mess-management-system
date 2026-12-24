# 8. Pertanyaan dan Keputusan yang Perlu Dikonfirmasi

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** daftar terbuka. Belum ada jawaban atau keputusan perusahaan.
**Tanggal:** 16 Desember 2026.

> Dokumen ini memisahkan hal-hal yang belum diputuskan dari narasi proposal. Semua pertanyaan, asumsi, dan keputusan terbuka dikumpulkan di sini agar proposal utama tetap fokus pada konsep. Isi dokumen ini **bukan** kebijakan perusahaan dan tidak boleh dianggap sudah disetujui.

---

## 1. Status proposal dan persetujuan

| No | Pertanyaan | Mengapa penting |
| --- | --- | --- |
| 1 | Apakah manajemen menyetujui arah pengembangan sistem manajemen mess dan penghuni? | Menentukan apakah pengerjaan dapat dimulai |
| 2 | Apakah cakupan dan urutan prioritas pada proposal disetujui? | Menentukan apa yang dikerjakan lebih dulu |
| 3 | Siapa pemilik keputusan produk yang dapat memutuskan perubahan lingkup? | Keputusan lambat menahan pengerjaan |
| 4 | Apakah target mulai 21 Desember 2026 dan selesai akhir Januari 2027 tetap dipakai? | Dengan rentang enam minggu, hanya pilot terbatas yang realistis |
| 5 | Apakah nama produk final sudah ditetapkan? | Nama "Floor" saat ini hanya nama kerja |

---

## 2. Struktur lokasi dan model data

| No | Pertanyaan / asumsi |
| --- | --- |
| 1 | Apakah "mess" selalu berarti satu gedung, atau bisa berupa beberapa unit terpisah? |
| 2 | Apakah setiap unit selalu berada di dalam satu mess? |
| 3 | Berapa jumlah kamar per unit dan tempat tidur per kamar yang umum? |
| 4 | Apakah tempat tidur bertingkat digunakan di semua lokasi? |
| 5 | Apakah asumsi berikut benar: satu unit biasanya maksimal dua kamar tidur, satu kamar maksimal empat penghuni, tempat tidur dapat bertingkat, dan semua unit berada dalam mess? |
| 6 | Apakah denah setiap unit tersedia, dan dalam format apa? |
| 7 | Apakah unit kosong tetap dicatat? |
| 8 | Apakah fasilitas melekat pada unit, kamar, atau tempat tidur? |
| 9 | Apakah data lama direkonstruksi, atau riwayat dimulai saat sistem diluncurkan? |
| 10 | Apakah satu orang dapat menempati lebih dari satu tempat tidur karena alasan khusus? |
| 11 | Apakah ada penghuni yang menempati unit tanpa penempatan resmi? |

---

## 3. Kebijakan hunian

| No | Pertanyaan |
| --- | --- |
| 1 | Apakah kebijakan gender berlaku per mess, per unit, atau per kamar? |
| 2 | Berapa lama masa tinggal maksimum? |
| 3 | Siapa yang boleh menyetujui perpanjangan atau pengecualian masa tinggal? |
| 4 | Apakah penempatan dapat dijadwalkan sebelum tanggal mulai? |
| 5 | Apakah pimpinan kamar ditunjuk admin atau dipilih penghuni? |
| 6 | Apakah jadwal tugas wajib atau opsional? |
| 7 | Bagaimana pelaksanaan tugas pimpinan kamar dinilai? |
| 8 | Apakah penghuni memiliki akun aplikasi sendiri? |

---

## 4. Fasilitas, aturan, dan maintenance

| No | Pertanyaan |
| --- | --- |
| 1 | Daftar fasilitas standar apa yang perlu dicatat? |
| 2 | Apakah fasilitas dihitung sebagai aset perusahaan? |
| 3 | Siapa yang berwenang mengubah aturan hunian? |
| 4 | Apakah prioritas dan target penyelesaian kerusakan (SLA) ditetapkan? |
| 5 | Siapa yang berwenang menyetujui biaya perbaikan di atas batas tertentu? |

---

## 5. Pengguna, peran, dan akses

| No | Pertanyaan |
| --- | --- |
| 1 | Peran aplikasi apa yang disetujui? (Usulan: Super Admin, Admin Mess/Unit, Staf Fasilitas, Pimpinan Kamar, Penghuni, Auditor, Layanan Integrasi.) |
| 2 | Apakah Admin Area dan Admin Unit perlu dipisah, atau cukup satu admin operasional dengan wilayah kerja? |
| 3 | Siapa pemilik keputusan untuk setiap situasi eskalasi: penempatan, kerusakan, keterlambatan keluar, konflik impor, permintaan data pribadi, dan insiden keamanan? |
| 4 | Apakah auditor boleh mengunduh data pribadi secara massal? |
| 5 | Apakah SSO atau MFA diperlukan? |

---

## 6. Hosting, keamanan, dan data pribadi

| No | Pertanyaan |
| --- | --- |
| 1 | Apakah data penghuni boleh disimpan di cloud, atau harus berada di jaringan perusahaan? |
| 2 | Hosting mana yang dipilih untuk pilot dan produksi: cloud terkelola, on-premises, atau hybrid? |
| 3 | Siapa pemilik infrastruktur, backup, dan pemulihan data? |
| 4 | Berapa target kehilangan data (RPO) dan waktu pemulihan (RTO)? |
| 5 | Berapa lama data pribadi disimpan? |
| 6 | Apa dasar pemrosesan data pribadi yang disepakati? |
| 7 | Siapa yang berwenang menyetujui akses data pribadi? |
| 8 | Apakah ada aturan internal atau hukum yang membatasi lokasi data? |
| 9 | Apakah kredensial yang pernah terekspos sudah dicabut dan diganti? |

---

## 7. Integrasi dan notifikasi

| No | Pertanyaan |
| --- | --- |
| 1 | Apakah API data karyawan tersedia? Bagaimana format, autentikasi, pemilik, dan SLA-nya? |
| 2 | Apakah perusahaan setuju sistem mess hanya membaca data karyawan dan tidak menulis balik ke sistem HR? |
| 3 | Apakah notifikasi email termasuk kebutuhan tahap awal? |
| 4 | Apakah Resend disetujui sebagai penyedia pengiriman email transaksional, termasuk verifikasi domain dan kuota gratis? |
| 5 | Apakah Resend digunakan untuk email autentikasi (verifikasi, pengaturan ulang kata sandi), atau tetap menggunakan Supabase Auth? |
| 6 | Template email dan dasar pemrosesan data untuk notifikasi apa yang disepakati? |
| 7 | Dasar persetujuan (opt-in) dan berhenti berlangganan (opt-out) untuk notifikasi email apa yang disetujui? |
| 8 | Bagaimana penanganan sensitif data pribadi dalam isi email, dan bagaimana mengatasi kegagalan pengiriman atau kehabisan kuota? |

---

## 8. Ukuran keberhasilan dan pelaksanaan

| No | Pertanyaan |
| --- | --- |
| 1 | Apakah target ukuran keberhasilan pada proposal disetujui? |
| 2 | Bagaimana baseline operasional saat ini diukur? |
| 3 | Siapa yang melakukan uji terima pengguna? |
| 4 | Kapan data denah dan daftar penghuni dapat disediakan? |
| 5 | Apakah tim dapat dialokasikan penuh waktu tanpa ditarik ke pekerjaan lain? |
| 6 | Apakah ada kebutuhan kepatuhan khusus yang belum diketahui? |
| 7 | Apakah anggaran operasional tahunan untuk hosting dan vendor tersedia? |

---

## 9. Asumsi yang dipakai proposal

Asumsi berikut digunakan agar konsep dapat dijelaskan. Semuanya **belum tervalidasi**.

1. Perusahaan belum memiliki aplikasi yang dipakai untuk mengelola dan memantau mess beserta penghuninya; informasi ini berasal dari pihak internal dan belum diverifikasi independen.
2. Satu unit umumnya memiliki paling banyak dua kamar tidur.
3. Satu kamar tidur menampung paling banyak empat penghuni.
4. Tempat tidur dapat bertingkat.
5. Semua unit berada di dalam satu mess.
6. Kapasitas dihitung dari jumlah tempat tidur aktif.
7. Satu penghuni hanya memiliki satu penempatan aktif; satu tempat tidur hanya dihuni satu penghuni aktif.
8. Perubahan penting dicatat dalam riwayat perubahan.
9. Fase pilot adalah pilot terbatas, bukan peluncuran seluruh fitur.
10. Integrasi data karyawan dan notifikasi email bersifat opsional.

---

## 10. Pertanyaan yang mungkin muncul saat presentasi

| Pertanyaan | Jawaban sementara |
| --- | --- |
| Mengapa tidak langsung menambah fitur? | Fitur di atas data yang salah akan memperbesar masalah. Fondasi dan data inti harus lebih dulu. |
| Apakah data lama hilang? | Tidak. Data lama diarsipkan dan diverifikasi; data yang tidak jelas ditandai untuk ditinjau. |
| Berapa biayanya? | Belum dapat dijawab tanpa lingkup, hosting, dan vendor yang disetujui. |
| Kapan selesai? | Pilot terbatas mungkin akhir Januari 2027 dengan syarat ketat; seluruh fitur perlu beberapa bulan. |
| Apakah penghuni perlu akun? | Belum diputuskan; tercantum di bagian 3. |
| Apakah data pribadi aman? | Akses dapat diatur sesuai peran dan riwayat perubahan, tetapi kebijakan retensi dan hosting harus diputuskan lebih dulu. |
| Apakah sistem bisa tanpa internet? | Bisa, jika memilih on-premises atau hybrid; keputusan belum diambil. |

---

## 11. Ringkasan keputusan yang diminta

1. Menyetujui arah pengembangan sistem manajemen mess dan penghuni.
2. Menetapkan struktur lokasi: mess → unit → kamar → tempat tidur.
3. Menetapkan kebijakan hunian: gender, masa tinggal, dan perpanjangan.
4. Menetapkan pengguna, peran, dan pemilik keputusan produk.
5. Menetapkan cakupan pilot dan urutan prioritas.
6. Menetapkan hosting dan pemilik infrastruktur.
7. Menetapkan apakah integrasi data karyawan dan notifikasi email termasuk prioritas.
8. Menetapkan ukuran keberhasilan dan baseline.
9. Menetapkan target waktu yang realistis.
10. Menyediakan data denah unit dan daftar penghuni untuk validasi.
