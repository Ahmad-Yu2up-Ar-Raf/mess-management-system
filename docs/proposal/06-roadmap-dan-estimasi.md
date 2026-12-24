# 6. Rencana Pengembangan

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** usulan perencanaan. Belum disetujui dan bukan komitmen tanggal atau anggaran.
**Tanggal:** 23 Desember 2026.
**Acuan metode:** `FINNAL_ROADMAP_METHOD.md`.

> Semua tanggal, tahapan, dan perkiraan di dokumen ini bersifat **indikatif (usulan)**. Pelaksanaan bergantung pada persetujuan, ketersediaan data, dan alokasi tim. Pertanyaan dan keputusan terbuka dicatat pada `08-pertanyaan-konfirmasi.pdf`.

---

## 1. Cara kerja yang diusulkan

Proyek FLOOR menggunakan **Hybrid Stage-Gate dengan sprint Agile mingguan**. Artinya:

- Konsep, lingkup uji coba terbatas, dan keputusan utama disepakati lebih dulu sebelum pengembangan dimulai.
- Pengembangan dikerjakan bertahap dalam sprint mingguan selama Januari 2027, dan pengujian dilakukan selama pengerjaan.
- Februari 2027 dipakai untuk pengujian sistem menyeluruh, pengujian penerimaan pengguna (UAT), dan pemeriksaan keamanan.
- Deployment ke production (lingkungan resmi yang dipakai pengguna) hanya dilakukan setelah pengujian, UAT, dan persetujuan akhir selesai.
- Presentasi konsep dipakai untuk menjelaskan usulan dan meminta keputusan; demo produk tidak diperlukan karena sistem belum dibangun.

Istilah **"uji coba terbatas"** dipakai untuk menggambarkan penggunaan awal sistem pada lingkup dan pengguna yang terbatas di lingkungan staging (lingkungan uji sebelum dipakai di lingkungan resmi), bukan peluncuran seluruh fitur.

---

## 2. Prinsip

1. **Benahi fondasi sebelum menambah fitur.** Data dan akses harus benar lebih dulu.
2. **Selesaikan inti penghunian sebelum tampilan canggih.**
3. **Jangan jadikan integrasi atau vendor sebagai syarat uji coba terbatas.**
4. **Setiap tahap punya hasil yang dapat diuji.**
5. **Fitur yang belum disetujui tetap berstatus usulan.**

---

## 3. Tahapan dan fokus

| Tahap | Fokus | Hasil utama | Perkiraan usaha (indikatif) |
| --- | --- | --- | --- |
| F0 | Fondasi | Akses sesuai peran, data awal, backup teruji, catatan perubahan | 3–4 person-weeks |
| F1 | Inti penghunian (lingkup uji coba terbatas) | Master mess/unit/kamar/tempat tidur, data penghuni, penempatan, perpindahan, keluar, laporan dasar | 10–14 person-weeks |
| F2 | Operasional | Fasilitas, aturan, pimpinan kamar, jadwal tugas, pelaporan kerusakan, foto, impor data | 8–12 person-weeks |
| F3 | Pengalaman pengguna | Denah interaktif, papan penempatan, tampilan penghuni | 4–8 person-weeks |
| F4 | Komunikasi | Notifikasi Email via Resend, pengingat, analitik | 4–6 person-weeks |
| F5 | Integrasi dan hosting | Sinkronisasi data karyawan, evaluasi/pemindahan hosting, SSO/MFA | 6–10 person-weeks |

Perkiraan usaha total untuk seluruh lingkup F0–F5 adalah **35–54 person-weeks** (indikatif, bukan harga atau janji waktu). Angka ini jauh melampaui target Januari. Karena itu, F2–F5 direncanakan setelah uji coba terbatas dievaluasi dan memerlukan persetujuan terpisah. Urutan dapat berubah sesuai prioritas manajemen.

**Catatan Januari:** F0 (3–4 person-weeks) dan F1 (10–14 person-weeks) sudah sangat ketat untuk diselesaikan dalam Januari. Prioritas Januari adalah fondasi dan alur inti yang disepakati untuk uji coba terbatas; fitur seperti denah interaktif, papan penempatan, notifikasi Email via Resend, integrasi data karyawan, dan media ditunda terlebih dahulu kecuali disetujui khusus untuk lingkup uji coba.

---

## 4. Rencana waktu Desember 2026 – Februari 2027

Rencana yang diminta adalah penyelesaian pengembangan lingkup pada Januari 2027, lalu bulan Februari dipakai untuk finishing, deployment, dan pengujian. Setelah dicocokkan dengan metode proyek, artinya:

- **Akhir Januari 2027:** kandidat uji coba terbatas selesai dibuat dan tersedia di **staging** — belum di production.
- **Februari 2027:** pengujian sistem, UAT dan pemeriksaan keamanan, keputusan lanjut/tunda dan deployment ke production bila memenuhi syarat, lalu pemantauan dan penutupan.
- **"Selesai Januari" tidak berarti seluruh fitur selesai atau aplikasi sudah live di production.**

| Tahap | Perkiraan waktu (indikatif) | Kegiatan dan hasil |
| --- | --- | --- |
| 1 | Desember 2026 | Menyusun masalah, konsep solusi, calon pengguna, fitur, gambaran data, roadmap, risiko, dan pertanyaan terbuka. **Hasil:** proposal dan bahan presentasi. |
| 2 | 28–30 Desember 2026 | Presentasi konsep kepada manajemen/klien dan meminta keputusan untuk melanjutkan. Tetapkan pemilik keputusan dan penyedia data. Tidak perlu demo produk. |
| 3 | 4–6 Januari 2027 | Kickoff dan penetapan lingkup setelah persetujuan: fitur yang masuk uji coba terbatas, fitur yang ditunda, penanggung jawab, cara komunikasi, dan jadwal keputusan. **Hasil:** lingkup uji coba terbatas dan backlog awal. |
| 4 | 4–8 Januari 2027 | Konfirmasi kebutuhan dan rancangan teknis: struktur lokasi, peran dan hak akses, aturan penempatan, data yang tersedia, pendekatan aplikasi dan database. Keputusan yang belum tersedia dicatat sebagai penghambat (blocker), bukan diasumsikan. **Hasil:** kebutuhan dan kriteria penerimaan. |
| 5 | 11–15 Januari 2027 (Sprint 0) | Menyiapkan lingkungan development dan staging, rencana pengujian, pemeriksaan database live, rencana backup dan pemulihan, baseline database, serta perbaikan keamanan. **Hasil:** fondasi kerja siap. |
| 6 | 18–22 Januari 2027 (Sprint 1) | Membangun bagian awal yang disepakati, seperti struktur mess/unit/kamar/tempat tidur dan data penghuni, beserta validasinya. Diuji selama pengerjaan. **Hasil:** alur awal tersedia untuk diuji di development/staging. |
| 7 | 25–29 Januari 2027 (Sprint 2) | Membangun alur prioritas berikutnya: penempatan, pencegahan penempatan ganda, perpindahan atau keluar sesuai lingkup, dan laporan hunian dasar. Code review dan pengujian dilakukan. **Hasil:** kandidat uji coba terbatas di staging. |
| 8 | Sekitar 29 Januari 2027 | Deploy kandidat ke staging dan persiapan pengujian: akun/peran uji, data yang disetujui, skenario pengujian. **Catatan:** ini bukan deploy production. |
| 9 | 1–5 Februari 2027 | Pengujian sistem menyeluruh: alur lokasi, penghuni, penempatan, perpindahan/keluar, laporan, validasi, konflik, dan penanganan error. Bug dicatat, diperbaiki, lalu diuji ulang. |
| 10 | 8–12 Februari 2027 | UAT dan pemeriksaan keamanan: pengguna yang ditunjuk menguji skenario kerja di staging. Periksa akses sesuai lingkup, privasi data, backup/restore, dan rencana rollback. **Hasil:** persetujuan penerimaan atau daftar masalah yang menghalangi rilis. |
| 11 | Sekitar 15–17 Februari 2027 | Keputusan lanjut/tunda dan deploy production. Deploy hanya jika UAT diterima, masalah kritis selesai, backup terverifikasi, serta pemilik bisnis dan teknis menyetujui. Jika belum siap, tunda dan perbaiki di staging. |
| 12 | 18–26 Februari 2027 | Pemantauan setelah deploy dan penutupan: pantau masalah, pastikan data dan akses berjalan benar, tangani bug uji coba, dokumentasikan hasil, lalu putuskan apakah dilanjutkan atau disesuaikan. |

Semua tanggal di atas adalah **usulan indikatif** dan dapat berubah sesuai persetujuan, ketersediaan data, serta alokasi tim.

---

## 5. Batasan jadwal, lingkup, dan keamanan data

- **Akhir Januari = kandidat uji coba terbatas di staging**, bukan production.
- **Deploy production hanya setelah pengujian sistem, UAT, pemeriksaan keamanan, backup terverifikasi, dan keputusan lanjut/tunda pada Februari.**
- Lingkup Januari dibatasi pada fondasi dan alur inti prioritas. Fitur pendukung dan integrasi tidak otomatis masuk lingkup uji coba terbatas.
- Jangan melakukan perubahan database production, menjalankan seed, atau menjalankan migrasi tanpa persetujuan dan backup yang sudah diverifikasi.
- Jangan mengulang (replay) migrasi `0000` atau `0001`, karena dokumen proyek menyatakan migrasi tersebut tidak sesuai dengan kondisi database live.
- Jika jadwal meleset atau persetujuan belum tersedia, jangan memaksakan deploy production; perbaiki di staging dan geser tanggal.

---

## 6. Syarat agar rencana berjalan

1. Arah, lingkup uji coba terbatas, struktur lokasi, peran, dan kebijakan hunian diputuskan paling lambat pada presentasi konsep 28–30 Desember 2026.
2. Kickoff dan penguncian lingkup selesai pada 4–6 Januari 2027.
3. Data denah/lokasi dan daftar penghuni untuk area uji tersedia pada tahap konfirmasi kebutuhan (4–8 Januari 2027).
4. Ada satu pemilik keputusan produk yang dapat memutuskan dengan cepat.
5. Tim tidak dialihkan ke pekerjaan lain selama sprint Januari.
6. Backup dan uji restore disiapkan sebelum perubahan data apa pun.

Jika syarat belum terpenuhi, tanggal bergeser dan dicatat sebagai risiko, bukan diasumsikan selesai.

---

## 7. Risiko utama

| Risiko | Dampak | Mitigasi usulan |
| --- | --- | --- |
| Keputusan lambat | Pengerjaan tertahan | Tetapkan pemilik keputusan dan tenggat |
| Data denah/lokasi tidak lengkap | Data tidak dapat dimigrasikan dengan benar | Survei unit; tandai data tidak jelas untuk ditinjau |
| Lingkup bertambah | Target tidak tercapai | Kunci daftar fitur uji coba terbatas |
| Tim terbagi ke pekerjaan lain | Kapasitas turun | Lindungi alokasi tim |
| Migrasi data gagal | Data hilang atau rusak | Backup, uji restore, dan rencana rollback |
| Integrasi belum tersedia | Fitur tertunda | Keluarkan integrasi dari syarat uji coba terbatas |
| Vendor belum disetujui | Fitur tertunda | Mulai dari fitur tanpa vendor |
| Beban Januari terlalu ketat | Kandidat staging terlambat | Batasi lingkup pada alur inti prioritas; jangan menjanjikan seluruh F0–F5 |

---

## 8. Hal yang masih perlu dikonfirmasi

Keputusan berikut belum ditetapkan dan tidak boleh dianggap disetujui:

- Struktur lokasi (mess/gedung, unit, kamar, tempat tidur) dan denah.
- Peran aplikasi, wilayah kerja, dan pemilik keputusan produk.
- Kebijakan gender, masa tinggal, dan cara pemilihan pimpinan kamar.
- Ketersediaan dan kontrak API data karyawan.
- Model hosting, pemilik infrastruktur, dan wilayah data.
- Penyedia email (Resend), biaya, SLA, kuota gratis, dan pemulihan.
- Target akhir yang disepakati, kriteria keberhasilan, dan baseline pengukuran.

Daftar lengkap ada pada `08-pertanyaan-konfirmasi.pdf`.

---

## 9. Dokumen terkait

- `01-ringkasan-eksekutif.pdf` — latar belakang dan ringkasan usulan
- `03-fitur.pdf` — fitur dan prioritas
- `05-hosting-integrasi-keamanan.pdf` — keamanan, hosting, dan integrasi
- `07-outline-presentasi.pdf` — susunan presentasi
- `08-pertanyaan-konfirmasi.pdf` — pertanyaan, asumsi, dan keputusan terbuka
- `docs/context/12-roadmap.md` — rincian teknis tahapan dan ketergantungan
- `FINNAL_ROADMAP_METHOD.md` — metodologi dan tahapan acuan
