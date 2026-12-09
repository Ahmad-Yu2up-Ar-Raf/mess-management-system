# Product Requirements Document (PRD) — DormFlow

**Produk:** DormFlow — Sistem Manajemen Asrama Karyawan dan Magang
**Perusahaan:** PT Four Best Synergy
**Status:** dokumen kanonik kebutuhan produk; **usulan**, bukan kontrak yang sudah disetujui.
**Tanggal:** 9 Desember 2026.
**Ringkasan manajemen:** [`docs/02-prd.md`](./02-prd.md).

> **Label**
> - **Kondisi saat ini (terverifikasi)** — ada bukti di kode/audit.
> - **Usulan** — rekomendasi yang belum diputuskan.
> - **Perlu konfirmasi** — keputusan perusahaan.

---

## 1. Latar Belakang dan Masalah

**Kondisi saat ini (terverifikasi):** DormFlow menyimpan data `mess`, `rooms`, dan `employes`. Satu karyawan hanya memiliki satu `roomId`; tidak ada riwayat perpindahan, kamar tidur, tempat tidur, tanggal masuk/keluar, fasilitas, maintenance, atau integrasi karyawan. Status kapasitas dihitung dari jumlah penghuni per room dan jumlah room per mess, bukan dari tempat tidur fisik.

**Masalah utama:**

1. Istilah “mess” dan “room” belum konsisten dengan realitas apartment (tower/unit/bedroom/bed).
2. Kapasitas tidak dapat diaudit karena tidak ada data tempat tidur.
3. Perpindahan dan keluar-masuk penghuni tidak memiliki jejak.
4. Data karyawan dan hunian berisiko ganda karena input manual.
5. Maintenance, fasilitas, aturan, dan tugas kamar belum tercatat.
6. Laporan manajemen belum dapat menjawab “siapa tinggal di mana, sejak kapan, sampai kapan, dan berapa kapasitas tersisa”.
7. Otorisasi data masih bergantung pada kode aplikasi karena koneksi database melewati RLS.

---

## 2. Tujuan dan Ukuran Keberhasilan

### 2.1 Tujuan

1. Menyediakan satu sumber kebenaran untuk tower, unit, kamar tidur, tempat tidur, penghuni, dan penugasan.
2. Memungkinkan perpindahan, check-in, check-out, dan perpanjangan yang tercatat.
3. Menampilkan kapasitas dan hunian yang akurat per tower/unit/kamar tidur/bed.
4. Mengurangi input ganda dan kesalahan data melalui impor dan integrasi.
5. Mendukung operasional fasilitas dan maintenance.
6. Menyediakan laporan yang dapat dipercaya untuk manajemen.
7. Menjaga keamanan dan privasi data penghuni.

### 2.2 Ukuran keberhasilan (usulan)

| Ukuran | Target awal (perlu konfirmasi) |
|---|---|
| Akurasi occupancy | 100% assignment aktif dapat ditelusuri ke bed |
| Data tanpa bed | 0 unit aktif tanpa konfigurasi bed |
| Perpindahan tanpa riwayat | 0 |
| Duplikat karyawan | 0 duplikat berdasarkan external_id/NIK yang tervalidasi |
| Waktu proses check-in | Turun dibanding proses manual (baseline perlu diukur) |
| Laporan bulanan | Tersedia tanpa rekap manual |
| Kejadian overbooking | 0 |
| Kepuasan pengguna | Ditetapkan setelah pilot |

---

## 3. Pemangku Kepentingan

| Pemangku kepentingan | Kebutuhan utama |
|---|---|
| Manajemen PT Four Best Synergy | Laporan hunian, kapasitas, biaya, keputusan kebijakan |
| HRD / People Operations | Data karyawan, status kerja, masa tinggal |
| Pengelola Asrama / Admin Area | Mengelola tower, unit, penghuni, penugasan |
| Staf Fasilitas | Maintenance, fasilitas, kondisi unit |
| Pimpinan Kamar | Jadwal tugas, aturan, laporan kondisi |
| Karyawan / Magang | Melihat hunian sendiri, aturan, jadwal |
| Tim IT | Hosting, keamanan, integrasi, backup |
| Vendor/penyedia WhatsApp | Pengiriman notifikasi (jika dipilih) |

---

## 4. Peran dan Matriks Izin

### 4.1 Definisi peran (usulan)

| Peran | Scope | Tanggung jawab |
|---|---|---|
| Super Admin | Global | Semua data, pengguna, peran, konfigurasi |
| Admin Area | Tower tertentu | Unit, penghuni, penugasan di area |
| Admin Unit | Unit tertentu | Penghuni dan penugasan di unit |
| Staf Fasilitas | Tower/unit | Maintenance, fasilitas, kondisi |
| Pimpinan Kamar | Bedroom | Jadwal tugas, laporan kondisi |
| Penghuni | Diri sendiri | Melihat hunian, aturan, jadwal, lapor masalah |
| Auditor | Global read-only | Melihat data dan audit tanpa mengubah |
| Layanan Integrasi | Terbatas | Sinkronisasi data karyawan, tanpa penugasan |

**Perlu konfirmasi:** apakah Admin Area dan Admin Unit dibutuhkan, atau cukup Super Admin + Admin Operasional.

### 4.2 Matriks izin

Simbol: **C** = create, **R** = read, **U** = update, **D** = delete/arsip, **A** = approve.

| Modul | Super Admin | Admin Area | Admin Unit | Staf Fasilitas | Pimpinan Kamar | Penghuni | Auditor | Integrasi |
|---|---|---|---|---|---|---|---|---|
| Tower | CRUD | R | R | R | — | — | R | — |
| Unit | CRUD | CRUD (scope) | R | R | R | — | R | — |
| Bedroom/bed | CRUD | CRUD (scope) | R | R | R | — | R | — |
| Karyawan | CRUD | CRUD (scope) | R | R | R (kamar) | R (diri) | R | CRU (terbatas) |
| Assignment | CRUD | CRUD (scope) | CRU (scope) | R | R | R (diri) | R | — |
| Transfer | CRUD | CRU (scope) | CRU (scope) | — | A (usulan) | — | R | — |
| Move-out | CRUD | CRU (scope) | CRU (scope) | — | R | — | R | — |
| Fasilitas | CRUD | CRUD (scope) | CRU | CRU | R | R | R | — |
| Maintenance | CRUD | CRUD (scope) | CRU | CRU | CR | CR (diri) | R | — |
| Aturan | CRUD | CRU | R | R | R | R | R | — |
| Jadwal tugas | CRUD | CRU | R | R | CRU | R (diri) | R | — |
| Pimpinan kamar | CRUD | CRU | R | — | — | R | R | — |
| Impor | CRUD | CRU (scope) | — | — | — | — | R | — |
| Laporan | R | R (scope) | R (scope) | R | R | R (diri) | R | — |
| Pengguna/peran | CRUD | — | — | — | — | — | R | — |
| Media | CRUD | CRU (scope) | CRU (scope) | CRU | CR | CR (diri) | R | — |
| Integrasi | CRUD | R | — | — | — | — | R | C/R terbatas |

**Aturan:**

- Scope berarti pengguna hanya dapat mengakses tower/unit yang ditetapkan.
- Penghuni hanya dapat melihat data dirinya; tidak dapat melihat data penghuni lain.
- Pimpinan kamar hanya dapat mengubah jadwal kamar yang dipimpinnya.
- Integrasi tidak boleh membuat/mengubah assignment atau peran.
- Auditor tidak boleh mengubah data.
- Semua akses ditolak secara default; izin diberikan eksplisit.

---

## 5. Kebutuhan Fungsional

Prioritas: **M** = Must (MVP), **S** = Should, **C** = Could, **W** = Won't (untuk saat ini).

### 5.1 Master data lokasi

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-LOC-01 | CRUD tower dengan kode, nama, alamat, status | M |
| FR-LOC-02 | CRUD unit di dalam tower dengan nomor, lantai, status, kebijakan gender | M |
| FR-LOC-03 | CRUD kamar tidur di dalam unit | M |
| FR-LOC-04 | CRUD bed dengan kode, posisi bunk, status | M |
| FR-LOC-05 | CRUD lease unit dengan tanggal mulai/selesai dan status | M |
| FR-LOC-06 | Mencegah penghapusan unit/bed yang memiliki assignment aktif | M |
| FR-LOC-07 | Menampilkan occupancy per tower/unit/bedroom/bed | M |

### 5.2 Karyawan dan magang

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-EMP-01 | CRUD karyawan/magang dengan data identitas dan status kerja | M |
| FR-EMP-02 | Pencarian berdasarkan nama, NIK, email, unit, status | M |
| FR-EMP-03 | Klasifikasi karyawan tetap, kontrak, magang/PKL | M |
| FR-EMP-04 | Menyimpan tanggal masuk, tanggal selesai, dan alasan | M |
| FR-EMP-05 | Mencegah duplikat berdasarkan external_id/NIK/email | M |
| FR-EMP-06 | Arsip karyawan tanpa menghapus riwayat | M |
| FR-EMP-07 | Impor spreadsheet dengan pratinjau dan laporan error | S |
| FR-EMP-08 | Ekspor daftar karyawan | S |

### 5.3 Penugasan dan perpindahan

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-ASG-01 | Menugaskan karyawan ke bed yang tersedia | M |
| FR-ASG-02 | Memindahkan karyawan antar bed/unit dengan riwayat | M |
| FR-ASG-03 | Check-out/move-out dengan tanggal dan alasan | M |
| FR-ASG-04 | Menetapkan tanggal rencana keluar (planned end) | M |
| FR-ASG-05 | Mencegah dua penghuni pada satu bed | M |
| FR-ASG-06 | Mencegah satu penghuni punya dua assignment aktif | M |
| FR-ASG-07 | Validasi gender/kebijakan unit | M |
| FR-ASG-08 | Menampilkan riwayat per penghuni dan per bed | M |
| FR-ASG-09 | Peringatan assignment yang melewati planned end | M |
| FR-ASG-10 | Backdate dengan izin dan alasan | S |
| FR-ASG-11 | Menjadwalkan perpindahan di masa depan | C |
| FR-ASG-12 | Drag-and-drop penugasan dengan konfirmasi | S |
| FR-ASG-13 | Layout 2D interaktif untuk memilih bed | S |

### 5.4 Fasilitas, aturan, tugas, dan pimpinan kamar

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-FAC-01 | Mencatat fasilitas per unit/bedroom dengan kondisi | S |
| FR-FAC-02 | Memperbarui kondisi fasilitas dan riwayatnya | S |
| FR-RULE-01 | Mengelola aturan per tower/unit dengan masa berlaku | S |
| FR-DUTY-01 | Membuat jadwal tugas per kamar/penghuni | C |
| FR-DUTY-02 | Menandai status tugas selesai/tidak | C |
| FR-LEAD-01 | Menunjuk pimpinan kamar dengan masa jabatan | S |
| FR-LEAD-02 | Membatasi satu pimpinan aktif per kamar | S |

### 5.5 Maintenance

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-MNT-01 | Membuat laporan kerusakan dengan judul, deskripsi, prioritas | S |
| FR-MNT-02 | Menautkan laporan ke unit/bedroom/bed/fasilitas | S |
| FR-MNT-03 | Mengunggah foto bukti ke Cloudinary | S |
| FR-MNT-04 | Status open/in_progress/resolved/cancelled | S |
| FR-MNT-05 | Menugaskan petugas dan mencatat resolusi | S |
| FR-MNT-06 | Riwayat dan filter laporan | S |
| FR-MNT-07 | Notifikasi WhatsApp opsional | C |
| FR-MNT-08 | Menandai bed/unit out-of-service selama perbaikan | S |

### 5.6 Impor dan ekspor

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-IMP-01 | Mengunggah CSV/XLSX dan memetakan kolom | S |
| FR-IMP-02 | Pratinjau baris valid/invalid sebelum commit | S |
| FR-IMP-03 | Validasi tipe, format tanggal, nilai enum, referensi | S |
| FR-IMP-04 | Deteksi duplikat internal dan terhadap database | S |
| FR-IMP-05 | Laporan error per baris/kolom yang dapat diunduh | S |
| FR-IMP-06 | Commit idempotent dengan batch dan audit | S |
| FR-IMP-07 | Tidak ada commit parsial diam-diam | S |
| FR-EXP-01 | Ekspor data terfilter ke Excel/CSV | M |

### 5.7 Integrasi API karyawan

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-INT-01 | Menarik data karyawan dari API perusahaan | C |
| FR-INT-02 | Memetakan external_id dan field | C |
| FR-INT-03 | Menampilkan konflik untuk ditinjau | C |
| FR-INT-04 | Sinkronisasi tidak mengubah assignment/peran | C |
| FR-INT-05 | Log setiap sinkronisasi | C |
| FR-INT-06 | Idempotent dan dapat diulang | C |

### 5.8 Notifikasi WhatsApp (opsional)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-WA-01 | Mengirim notifikasi maintenance, expiry, dan pengingat melalui outbox | C |
| FR-WA-02 | Mencatat status kirim, gagal, retry, dan opt-out | C |
| FR-WA-03 | Menggunakan template yang disetujui penyedia | C |
| FR-WA-04 | Menyimpan log tanpa isi pesan sensitif | C |

**Opsi pengiriman:**

1. **WhatsApp Business Platform Cloud API** langsung dari Meta — kendali lebih besar, tetapi perusahaan mengelola akun bisnis, template, dan penagihan.
2. **Business Solution Provider (BSP)** resmi — onboarding dan dukungan lebih mudah, dengan biaya layanan tambahan.
3. **Gateway tidak resmi** — **tidak disarankan** karena melanggar ketentuan layanan dan berisiko nomor diblokir.

**Biaya:** Meta menagih berdasarkan kategori dan negara; BSP dapat menambah biaya Langganan, markup, atau biaya per percakapan. Angka pasti **perlu konfirmasi** ke penyedia. Jangan mencantumkan tarif tanpa penawaran resmi.

**Privasi:** gunakan opt-in eksplisit, batasi data pada nama/nomor/unit/ID tiket, jangan kirim detail sensitif, sediakan opt-out, batasi akses log, dan sepakati retensi serta pemrosesan data dengan vendor. Notifikasi tidak boleh menjadi satu-satunya kanal untuk keputusan penting.

### 5.9 Media, laporan, dan audit

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-MED-01 | Unggah foto unit/maintenance via Cloudinary | S |
| FR-MED-02 | Menghapus/mengarsipkan media sesuai lifecycle | S |
| FR-RPT-01 | Laporan occupancy per tower/unit | M |
| FR-RPT-02 | Laporan penghuni akan keluar | M |
| FR-RPT-03 | Laporan maintenance | S |
| FR-RPT-04 | Laporan distribusi gender/status/tipe kerja | S |
| FR-AUD-01 | Audit log untuk assignment, penghapusan, peran, impor | M |
| FR-AUD-02 | Filter audit berdasarkan aktor/entitas/tanggal | S |

---

## 6. Aturan Bisnis

1. Satu penghuni hanya boleh memiliki satu assignment aktif.
2. Satu bed hanya boleh dihuni satu penghuni aktif.
3. Assignment hanya ke bed aktif di unit aktif dengan lease aktif (kecuali persetujuan khusus).
4. Kapasitas unit dan kamar tidur diturunkan dari jumlah bed aktif.
5. Bed/unit/bedroom yang memiliki assignment aktif tidak boleh dihapus keras.
6. Perpindahan menutup assignment lama dan membuat assignment baru dalam satu transaksi.
7. Check-out menutup assignment, bukan menghapusnya.
8. Penghuni nonaktif tidak otomatis dihapus dari riwayat; assignment harus ditutup dengan alasan.
9. Planned end yang terlewati memicu peringatan, bukan pengeluaran otomatis.
10. Unit dengan lease berakhir memicu peringatan; penghuni tidak otomatis dikeluarkan.
11. Kapasitas tidak boleh dikurangi di bawah jumlah penghuni aktif tanpa rencana relokasi.
12. Pimpinan kamar harus penghuni aktif di kamar tersebut (usulan).
13. Impor tidak boleh membuat assignment; impor hanya data master.
14. Integrasi tidak boleh mengubah assignment, peran, atau data keuangan.
15. Semua perubahan kritis dicatat di audit log.
16. Data yang dihapus dari master harus diarsipkan, bukan dihapus permanen, jika memiliki riwayat.
17. Foto maintenance tidak boleh berisi data sensitif yang tidak diperlukan.
18. Notifikasi WhatsApp hanya dikirim ke nomor yang memiliki dasar penggunaan dan persetujuan.

---

## 7. Kasus Tepi

| Kasus | Penanganan usulan |
|---|---|
| Dua admin menugaskan bed yang sama | Row lock + partial unique index + `409` |
| Transfer pada tanggal yang sama | Urutkan dengan timestamp; assignment lama ditutup, baru dibuat |
| Karyawan keluar tetapi assignment masih aktif | Tandai `expired`/`needs_review`; admin menutup assignment |
| Unit disewakan kembali saat penghuni lama belum keluar | Blokir atau minta keputusan; tampilkan konflik |
| Kapasitas bed dikurangi saat terisi | Tolak; minta relokasi |
| Bed rusak saat dihuni | Buat tiket maintenance; pindahkan sementara dengan riwayat |
| Unit nonaktif | Sembunyikan dari pilihan assignment baru; penghuni tetap terlihat |
| Gender tidak cocok | Tolak dengan pesan jelas; izin khusus harus tercatat |
| Data impor duplikat | Tampilkan konflik; pengguna memilih lewati/gabung/perbarui |
| File impor berformula/encoding aneh | Validasi dan tampilkan error; jangan evaluasi formula |
| NIK kosong/format salah | Tolak baris atau tandai peringatan sesuai aturan |
| Cloudinary berhasil, DB gagal | Tandai aset `pending`, jalankan orphan sweep |
| DB berhasil, upload gagal | Tampilkan retry; jangan simpan URL palsu |
| WhatsApp gagal | Simpan di outbox, retry, tampilkan status |
| Koneksi on-prem terputus | Aplikasi menampilkan error yang jelas; data tidak hilang |
| Karyawan punya dua NIK berbeda | Review manual; jangan merge otomatis |
| Penghuni pindah ke unit lain di tower yang sama | Riwayat tetap; occupancy kedua unit diperbarui |
| Pimpinan kamar pindah/keluar | Akhiri masa jabatan; tunjuk pengganti |
| Foto maintenance terlalu besar | Tolak dengan batas ukuran; sarankan kompresi |
| Audit log penuh | Retensi dan arsip; jangan hapus data aktif |

---

## 8. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| Keamanan | RBAC + scope; RLS sebagai lapisan kedua; least privilege; audit |
| Privasi | Minimalisasi PII; akses berbasis kebutuhan; retensi jelas |
| Kinerja | Daftar utama < 2 detik pada data uji; occupancy view terindeks |
| Ketersediaan | Target ditetapkan manajemen; degradasi yang jelas saat gangguan |
| Aksesibilitas | WCAG 2.2 AA; keyboard; fokus; kontras; teks alternatif |
| Responsif | Mobile 360px, tablet 768px, desktop 1280px+ |
| Lokalisasi | Bahasa Indonesia; format tanggal `dd/mm/yyyy` atau `dd MMM yyyy`; zona Asia/Jakarta |
| Auditabilitas | Perubahan kritis tercatat; log tidak dapat diubah pengguna biasa |
| Backup | Backup dan restore teruji; target RPO/RTO perlu konfirmasi |
| Maintainability | Satu sumber kebenaran; validasi konsisten; test untuk alur kritis |
| Interoperabilitas | API versioned; format JSON; integrasi read-only untuk karyawan |

---

## 9. MVP dan Prioritas

### 9.1 Must (MVP)

- Tower, unit, bedroom, bed.
- Karyawan dan magang.
- Assignment, transfer, move-out, riwayat.
- Occupancy dan laporan dasar.
- Peran minimal: Super Admin, Admin Area, Staf Fasilitas, Penghuni.
- Audit log.
- Validasi kapasitas dan konflik.
- Impor data master dasar (bisa bertahap).
- Backup dan keamanan dasar.

### 9.2 Should

- Fasilitas dan maintenance.
- Cloudinary.
- Pimpinan kamar dan aturan.
- Impor dengan pratinjau penuh.
- Layout 2D.
- Drag-and-drop.
- Ekspor lanjutan.

### 9.3 Could

- Jadwal tugas.
- Notifikasi WhatsApp.
- Portal penghuni.
- Integrasi API karyawan.
- Analitik prediktif.

### 9.4 Won't (saat ini)

- Pembayaran sewa/tagihan.
- Aplikasi seluler native.
- Absensi/biometrik.
- Manajemen kontrak hukum lengkap.
- Integrasi payroll.

---

## 10. Acceptance Criteria

### 10.1 Assign

**Given** bed aktif dan kosong, **when** admin menugaskan penghuni aktif, **then** assignment aktif dibuat, occupancy bertambah, audit tercatat.

**Given** bed sudah terisi, **when** admin menugaskan penghuni lain, **then** sistem menolak dengan `409` dan tidak ada data yang berubah.

### 10.2 Transfer

**Given** penghuni dengan assignment aktif, **when** admin memindahkan ke bed lain, **then** assignment lama ditutup, assignment baru dibuat, kedua riwayat terlihat, dan occupancy dua unit diperbarui.

### 10.3 Move-out

**Given** assignment aktif, **when** admin mencatat keluar, **then** assignment ditutup dengan tanggal/alasan, bed menjadi tersedia, riwayat tetap ada.

### 10.4 Expiry

**Given** assignment dengan `planned_end_at` yang terlewati, **when** dashboard dibuka, **then** data muncul di daftar “perlu tindakan” dan tidak otomatis dihapus.

### 10.5 Import

**Given** file dengan baris valid dan invalid, **when** pratinjau dijalankan, **then** jumlah valid/invalid dan error per baris ditampilkan; commit hanya memproses baris yang disetujui.

### 10.6 Maintenance

**Given** laporan kerusakan, **when** petugas mengubah status menjadi resolved, **then** resolusi dan waktu tercatat; jika bed ditandai out-of-service, status kembali sesuai keputusan admin.

### 10.7 Authorization

**Given** pengguna Admin Area Tower H, **when** mengakses unit Tower G, **then** sistem menolak `403` dan tidak membocorkan data.

---

## 11. Di Luar Lingkup

- Implementasi kode dalam fase dokumentasi ini.
- Kebijakan legal, pajak, atau ketenagakerjaan.
- Harga sewa, tagihan, dan pembayaran.
- Aplikasi seluler native.
- Penggajian dan absensi.
- Integrasi API yang belum dikonfirmasi.

---

## 12. Pertanyaan Terbuka

1. Siapa pemilik keputusan untuk kebijakan hunian dan gender?
2. Apakah Admin Area dan Admin Unit diperlukan?
3. Apakah penghuni memiliki akun login?
4. Apakah pimpinan kamar ditunjuk admin atau dipilih penghuni?
5. Apakah data lama harus direkonstruksi?
6. Apakah impor harus tersedia di MVP?
7. Apakah WhatsApp diperlukan di fase awal?
8. Apakah API karyawan tersedia?
9. Berapa target RPO/RTO dan retensi data?
10. Apa kriteria “kamar layak” dan SLA maintenance?

---

## 13. Tautan Terkait

- Ringkasan manajemen: [`docs/02-prd.md`](./02-prd.md)
- Alur pengguna: [`docs/03-user-flows.md`](./03-user-flows.md)
- Model data: [`docs/DATABASE.md`](./DATABASE.md)
- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Roadmap: [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)
- Design system: [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)
