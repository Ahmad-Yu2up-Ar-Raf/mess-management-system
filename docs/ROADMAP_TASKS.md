# Roadmap dan Daftar Tugas — DormFlow

**Status:** usulan prioritas dan urutan kerja; bukan komitmen jadwal.
**Tanggal:** 9 Desember 2026.
**Ringkasan manajemen:** [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md).
**Terkait:** [`docs/PRD.md`](./PRD.md), [`docs/DATABASE.md`](./DATABASE.md), [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md).

> Ukuran usaha memakai T-shirt size (`S`, `M`, `L`, `XL`) dan **indikatif**. Estimasi tanggal dan biaya harus dibuat oleh tim yang akan mengeksekusi setelah lingkup disetujui.

---

## 1. Prinsip Priorisasi

1. **Perbaiki fondasi sebelum menambah layar.** Model data dan otorisasi lebih penting daripada fitur visual.
2. **Satu sumber kebenaran.** Jangan membuat dua modul yang menghitung occupancy dengan cara berbeda.
3. **Keselamatan data lebih dulu.** Backup, migrasi, dan audit sebelum impor massal.
4. **Nilai operasional lebih dulu.** Assignment, move-out, dan laporan dasar mengalahkan layout 2D.
5. **Fitur yang belum dibutuhkan ditunda.** Jangan membangun integrasi sebelum API tersedia.
6. **Aksesibilitas bukan tambahan.** Drag-and-drop harus punya alternatif keyboard sejak awal.

---

## 2. MVP (Must)

MVP harus dapat menjawab:

- Siapa tinggal di unit/bed mana?
- Sejak kapan dan sampai kapan?
- Berapa bed tersedia di setiap unit?
- Siapa yang akan keluar dalam 30/60/90 hari?
- Siapa yang berwenang mengubah data?

### 2.1 Cakupan MVP

| Modul | Cakupan |
|---|---|
| Master lokasi | Tower, unit, bedroom, bed |
| Karyawan | CRUD, status, tipe kerja, tanggal masuk/keluar |
| Assignment | Assign, transfer, move-out, riwayat |
| Occupancy | Ringkasan per tower/unit/bedroom |
| Peran | Super Admin, Admin Area, Staf Fasilitas, Penghuni (minimal) |
| Audit | Assignment dan perubahan kritis |
| Laporan | Occupancy, expiring, ekspor dasar |
| Keamanan | Scope owner, validasi, backup |
| Migrasi | Baseline dan backfill data lama |

### 2.2 Di luar MVP

- Layout 2D interaktif (Should).
- Drag-and-drop (Should).
- WhatsApp (Could).
- Integrasi API (Could, tergantung ketersediaan).
- Portal penghuni lengkap (Could).
- Dark mode (Could).

---

## 3. Fase dan Task

### Fase 0 — Stabilisasi dan Baseline

**Tujuan:** memastikan tidak ada risiko data/keamanan yang terbawa ke pengembangan berikutnya.

| ID | Task | Ukuran | Dependensi | Acceptance |
|---|---|---|---|---|
| F0-01 | Audit ulang otorisasi semua server action/query; pastikan `user_id` dan null guard | M | — | Tidak ada akses lintas pemilik; test negatif lulus |
| F0-02 | Buat baseline migrasi dari skema live; tandai `0000`/`0001` historis | S | — | Migrasi baru dapat dijalankan di staging |
| F0-03 | Tambah indeks minimum (`user_id`, `mees_id`, `roomId`, status) | S | F0-02 | `EXPLAIN` membaik; tidak ada regresi |
| F0-04 | Perbaiki bug tanggal grafik dan `limit(30)` pada agregat | S | — | Angka grafik cocok dengan query manual |
| F0-05 | Hapus/arahkan tautan mati `/dashboard/inventory` | S | — | Tidak ada 404 dari menu |
| F0-06 | Tambah test alur kritis (auth, assign, kapasitas) | M | — | Test berjalan di CI/local |
| F0-07 | Dokumentasikan backup/restore dan uji restore | M | — | Restore berhasil di staging |
| F0-08 | Perbaiki `.env.example` atau hapus klaim README | S | — | README akurat |

### Fase 1 — Domain Inti (MVP)

**Tujuan:** mengganti model `mess/rooms/employes` menjadi tower/unit/bedroom/bed dan assignment historis.

| ID | Task | Ukuran | Dependensi | Acceptance |
|---|---|---|---|---|
| F1-01 | Finalkan glosarium dan keputusan tower/unit/bedroom/bed | S | F0 | Disetujui manajemen |
| F1-02 | Buat skema `towers`, `units`, `bedrooms`, `beds`, `leases` | L | F1-01 | Migrasi staging lulus |
| F1-03 | Buat `employees` dan pemetaan dari `employes` | M | F1-02 | Semua karyawan lama terpetakan |
| F1-04 | Buat `assignments` + constraint + audit | L | F1-03 | Assign/transfer/move-out atomik |
| F1-05 | Backfill tower/unit dari `mess/rooms` | M | F1-02 | Jumlah dan relasi cocok |
| F1-06 | Backfill assignment dari `roomId` (atau tandai `needs_review`) | L | F1-04, F1-05 | Tidak ada duplikat; status jelas |
| F1-07 | API/CRUD tower/unit/bedroom/bed | L | F1-02 | Endpoint + validasi |
| F1-08 | API/CRUD karyawan dan riwayat | L | F1-03 | CRUD + pencarian |
| F1-09 | API assign/transfer/move-out | L | F1-04 | Konflik 409; audit |
| F1-10 | UI daftar dan detail occupancy | L | F1-07, F1-09 | Angka cocok dengan DB |
| F1-11 | Peran dan scope minimal | M | F1-07 | Uji akses per peran |
| F1-12 | Laporan occupancy dan expiring | M | F1-10 | Ekspor benar |
| F1-13 | Audit log dan tampilan | M | F1-04 | Aksi kritis tercatat |
| F1-14 | Migrasi produksi + rollback plan | L | F1-05, F1-06 | Cutover terkontrol |

### Fase 2 — Operasional Asrama

**Tujuan:** fasilitas, maintenance, media, impor, dan pimpinan kamar.

| ID | Task | Ukuran | Dependensi | Acceptance |
|---|---|---|---|---|
| F2-01 | Fasilitas per unit/bedroom | M | F1-02 | CRUD + kondisi |
| F2-02 | Tiket maintenance + status + assignee | L | F2-01 | Alur open→resolved |
| F2-03 | Cloudinary signed upload + metadata | L | F2-02 | Foto tertaut ke tiket |
| F2-04 | Aturan hunian per unit/tower | M | F1-02 | Berlaku sesuai tanggal |
| F2-05 | Pimpinan kamar | M | F1-04 | Satu aktif per kamar |
| F2-06 | Impor spreadsheet dengan preview/error | L | F1-08 | Commit idempotent |
| F2-07 | Ekspor Excel/CSV | M | F1-10 | Filter konsisten |
| F2-08 | Layout 2D dasar | L | F1-07 | Klik bed → detail; keyboard |
| F2-09 | Drag-and-drop assignment | L | F2-08 | Konfirmasi + rollback |
| F2-10 | Notifikasi in-app | M | F2-02 | Daftar dan status baca |

### Fase 3 — Penghuni dan Komunikasi

| ID | Task | Ukuran | Dependensi | Acceptance |
|---|---|---|---|---|
| F3-01 | Portal penghuni (hunian, aturan, jadwal) | L | F1-11 | Hanya data sendiri |
| F3-02 | Laporan masalah oleh penghuni | M | F2-02 | Tiket masuk |
| F3-03 | Jadwal tugas | L | F2-05 | Status tugas |
| F3-04 | WhatsApp outbox + template | L | F2-02 | Retry, status, opt-out |
| F3-05 | Pengingat expiry otomatis | M | F1-12 | Terkirim sesuai jadwal |
| F3-06 | Analitik tren occupancy | M | F1-10 | Angka dapat dipertanggungjawabkan |

### Fase 4 — Integrasi dan Infrastruktur

| ID | Task | Ukuran | Dependensi | Acceptance |
|---|---|---|---|---|
| F4-01 | Kontrak API karyawan | M | F3 | Disetujui pemilik API |
| F4-02 | Sinkronisasi + run log | L | F4-01 | Idempotent |
| F4-03 | Antrean konflik + review | M | F4-02 | Tidak menimpa diam-diam |
| F4-04 | Evaluasi hosting | M | — | Keputusan manajemen |
| F4-05 | Migrasi cloud/on-prem/hybrid | XL | F4-04 | Restore dan cutover teruji |
| F4-06 | SSO/MFA (jika diperlukan) | L | F4-04 | Uji akses |
| F4-07 | Observability dan alert | M | F4-05 | Log/metrics/alert aktif |

---

## 4. Dependensi dan Urutan Kritis

```text
F0 (stabilisasi)
  → F1-01 (glosarium)
  → F1-02 (skema lokasi)
  → F1-03/F1-04 (karyawan/assignment)
  → F1-09 (transaksi assign)
  → F1-10/F1-12 (UI/laporan)
  → F1-14 (cutover)
  → F2 (operasional)
  → F3 (penghuni/notifikasi)
  → F4 (integrasi/hosting)
```

**Jangan mulai:**

- Impor massal sebelum constraint assignment dan backup siap.
- Integrasi sebelum API HR tersedia.
- WhatsApp sebelum kebijakan privasi dan penyedia disetujui.
- Layout 2D sebelum struktur bedroom/bed stabil.
- Migrasi hosting sebelum aplikasi stabil dan backup teruji.

---

## 5. Analisis Fitur

| Fitur | Nilai | Kompleksitas | Risiko | Rekomendasi |
|---|---|---|---|---|
| Riwayat assignment | Tinggi | Sedang | Data lama tidak lengkap | MVP |
| Kapasitas berbasis bed | Tinggi | Sedang | Denah belum diketahui | MVP |
| Layout 2D | Sedang | Tinggi | Data denah, aksesibilitas | Should, setelah struktur stabil |
| Drag-and-drop | Sedang | Sedang | Aksesibilitas, konflik | Should, dengan alternatif keyboard |
| Impor spreadsheet | Tinggi | Tinggi | Duplikat, data kotor | Should, mulai dari template kecil |
| Cloudinary | Sedang | Sedang | Privasi, biaya | Should, untuk maintenance/unit |
| Maintenance | Tinggi | Sedang | SLA belum ada | Should |
| WhatsApp | Sedang | Sedang | Biaya, privasi, deliverability | Could, setelah opt-in |
| Fasilitas/aturan | Sedang | Rendah | Data tidak konsisten | Should |
| Jadwal tugas | Rendah–sedang | Sedang | Adopsi | Could |
| Pimpinan kamar | Sedang | Rendah | Kebijakan penunjukan | Should |
| Integrasi API | Tinggi | Tinggi | API belum ada | Could, tergantung HR |
| Portal penghuni | Sedang | Tinggi | Dukungan akun | Could |
| Analitik lanjutan | Sedang | Sedang | Kualitas data | Could |

---

## 6. Estimasi Indikatif

| Fase | Ukuran relatif | Catatan |
|---|---|---|
| F0 | Kecil–sedang | Bisa dikerjakan sambil menyiapkan F1 |
| F1 | Besar | Inti nilai; perlu waktu untuk pemetaan data |
| F2 | Besar | Bergantung pada kesiapan operasional |
| F3 | Sedang–besar | Bergantung pada kebijakan dan vendor |
| F4 | Besar–sangat besar | Bergantung pada hosting dan API |

**Jangan mengubah ukuran ini menjadi tanggal tanpa perencanaan tim.** Faktor penentu: ketersediaan data denah, keputusan peran, kualitas data lama, dan kesiapan API.

---

## 7. Risiko Roadmap

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data denah tidak lengkap | Migrasi assignment tertunda | Survei unit; status `needs_review` |
| Keputusan peran lambat | UI/API harus diubah | Tetapkan peran minimum MVP |
| Scope melebar | MVP tidak selesai | Kunci Must/Should/Could |
| API HR tidak tersedia | F4 tertunda | Jangan jadikan blocker MVP |
| Vendor WhatsApp/Cloudinary belum disetujui | F2/F3 tertunda | Mulai dari fitur tanpa vendor |
| Migrasi produksi gagal | Kehilangan data | Backup, staging, rollback, cutover |
| Tim tidak punya kapasitas | Kualitas turun | Prioritaskan F0+F1; tunda F2+ |
| Perubahan hosting di tengah jalan | Rework | Pisahkan keputusan hosting dari model data |

---

## 8. Definition of Done

- Kode, migrasi, dan dokumentasi selaras.
- Validasi server dan klien.
- Audit log untuk aksi kritis.
- Test alur utama lulus.
- Aksesibilitas diperiksa.
- Tidak ada data lintas pemilik.
- Backup sebelum migrasi.
- Dokumentasi pengguna diperbarui.
- Monitoring dan rollback tersedia.

---

## 9. Keputusan Sebelum Mulai

1. Setujui glosarium dan hierarki fisik.
2. Setujui peran minimum MVP.
3. Setujui kebijakan gender dan masa tinggal.
4. Setujui apakah data lama direkonstruksi.
5. Setujui hosting dan tim pengelola.
6. Setujui anggaran vendor (Cloudinary/WhatsApp).
7. Setujui target RPO/RTO.
8. Setujui siapa yang memiliki keputusan produk.

---

## 10. Tautan Terkait

- Kebutuhan: [`docs/PRD.md`](./PRD.md)
- Data: [`docs/DATABASE.md`](./DATABASE.md)
- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Media: [`docs/MEDIA_CLOUDINARY.md`](./MEDIA_CLOUDINARY.md)
- Desain: [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)
