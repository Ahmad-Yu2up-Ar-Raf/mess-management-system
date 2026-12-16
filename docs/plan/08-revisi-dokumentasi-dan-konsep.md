# Rencana Revisi Dokumentasi dan Konsep

**Proyek:** Floor Management System → Sistem Manajemen Asrama PT Four Best Synergy
**Tanggal:** 9 Desember 2026
**Status:** rencana kerja dokumentasi; tidak ada implementasi kode atau perubahan data.
**Dasar:** `docs/TASK.md` dan `docs/reports/analysis/08-audit-dokumentasi-dan-konsep.md`.

---

## 1. Tujuan

Menghasilkan dokumentasi berbahasa Indonesia yang:

- akurat terhadap kode dan basis data saat ini;
- memisahkan fakta, usulan, dan keputusan yang masih terbuka;
- menjelaskan model domain tower/unit/bedroom/bed tanpa mencampuradukkan istilah;
- memberi arah implementasi yang dapat ditindaklanjuti tim teknis;
- dapat dipahami manajemen non-teknis;
- tidak menggandakan sumber kebenaran.

---

## 2. Batasan

- Hanya berkas Markdown di dalam repositori yang boleh diubah.
- Tidak mengubah kode, konfigurasi, dependensi, skema, atau data.
- Tidak membaca atau menyalin kredensial.
- Tidak mengarang kebijakan perusahaan, biaya, SLA, atau detail API.
- Tidak menimpa pekerjaan pengguna yang sudah ada (`docs/TASK.md`, laporan audit `01`–`07`, rencana `01`–`07`).
- Diagram cloud Mermaid hanya dua dan hanya di proyek `WORK` bila akses terkonfirmasi.

---

## 3. Prinsip Penulisan

1. **Satu topik, satu sumber kebenaran.** Dokumen teknis baru menjadi kanon; dokumen bernomor menjadi ringkasan manajemen.
2. **Label eksplisit.** Setiap klaim diberi label **Kondisi saat ini (terverifikasi)**, **Usulan**, atau **Perlu konfirmasi**.
3. **Bukti, bukan ingatan.** Versi, rute, tabel, dan perilaku dikutip dari file atau audit yang disebutkan.
4. **Bahasa sederhana.** Istilah teknis diberi penjelasan singkat saat pertama muncul.
5. **Jangan mengisi kekosongan dengan asumsi.** Tulis pertanyaan terbuka dan pemilik keputusan.
6. **Perbedaan pendapat dipertahankan.** Jika dokumen lama bertentangan dengan kode, kode menang; dokumen lama dikoreksi dengan catatan.

---

## 4. Deliverable

### 4.1 Fase 1 — Audit dan rencana (selesai)

| Berkas                                                     | Isi                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `docs/reports/analysis/08-audit-dokumentasi-dan-konsep.md` | Temuan audit, kondisi terverifikasi, konflik dokumen, analisis domain, risiko, peta dokumen |
| `docs/plan/08-revisi-dokumentasi-dan-konsep.md`            | Rencana ini                                                                                 |

### 4.2 Fase 2 — Dokumen kanonik baru

| Berkas                     | Peran                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                | Aturan wajib bagi agen/kontributor: sumber kebenaran, batasan, glosarium, perintah verifikasi                  |
| `docs/PRD.md`              | Kebutuhan produk lengkap: peran, izin, kebutuhan fungsional/non-fungsional, aturan, edge case, MVP, acceptance |
| `docs/ARCHITECTURE.md`     | Arsitektur saat ini dan usulan, auth, state, validasi, error, migrasi, backup, keamanan, integrasi, hosting    |
| `docs/API_CONTRACTS.md`    | Konvensi API, endpoint, contoh payload, error, idempotency, integrasi                                          |
| `docs/DATABASE.md`         | Skema saat ini, ERD usulan, constraint, kapasitas, riwayat, migrasi, backup                                    |
| `docs/MEDIA_CLOUDINARY.md` | Alur upload, folder, akses, transformasi, lifecycle, penghapusan, biaya                                        |
| `docs/DESIGN_SYSTEM.md`    | Arah merek, token, tipografi, komponen, aksesibilitas, responsif                                               |
| `docs/ROADMAP_TASKS.md`    | Prioritas, MVP, fase, task ID, dependensi, acceptance, risiko                                                  |

### 4.3 Fase 2 — Revisi dokumen yang ada

| Berkas                                          | Perubahan utama                                                                   |
| ----------------------------------------------- | --------------------------------------------------------------------------------- |
| `README.md`                                     | Versi dan struktur aktual, peta dokumen, batasan, cara menjalankan, koreksi klaim |
| `docs/01-consep-dan-ringkasan-eksekutif.md`     | Konsep eksekutif yang selaras dengan model domain dan bukti                       |
| `docs/02-prd.md`                                | Ringkasan PRD + tautan ke kanon; matriks peran ringkas; MVP                       |
| `docs/03-user-flows.md`                         | Alur lengkap semua peran dan fitur baru, Mermaid                                  |
| `docs/04-erd-proposal.md`                       | ERD usulan dengan tower/unit/bedroom/bed, riwayat, constraint                     |
| `docs/05-arsitektur-dan-keputusan-teknologi.md` | Arsitektur aktual + usulan, hosting, keamanan, migrasi                            |
| `docs/06-roadmap-pengembangan.md`               | Roadmap berbasis fase, prioritas, dependensi                                      |
| `docs/07-outline-presentasi.md`                 | Slide manajemen dengan temuan, demo, keputusan                                    |

---

## 5. Urutan Pengerjaan

1. **Fondasi kanonik:** `docs/DATABASE.md` dan `docs/PRD.md`.
   Alasan: semua dokumen lain bergantung pada istilah dan aturan yang sama.
2. **Arsitektur dan API:** `docs/ARCHITECTURE.md`, `docs/API_CONTRACTS.md`.
3. **Media dan desain:** `docs/MEDIA_CLOUDINARY.md`, `docs/DESIGN_SYSTEM.md`.
4. **Roadmap:** `docs/ROADMAP_TASKS.md`.
5. **Ringkasan manajemen:** revisi `01`–`07`.
6. **Indeks dan aturan:** `README.md`, `AGENTS.md`.
7. **Verifikasi:** tautan, Mermaid, label, git diff.
8. **Mermaid cloud:** dua diagram, setelah akses proyek `WORK` terkonfirmasi.

---

## 6. Rincian Isi per Dokumen

### 6.1 `docs/PRD.md`

- Ringkasan masalah dan tujuan.
- Pemangku kepentingan dan persona.
- Peran aplikasi + matriks izin per modul/scope.
- Kebutuhan fungsional per modul:
  - tower/unit/bedroom/bed;
  - karyawan dan magang;
  - assignment, transfer, move-out, expiry;
  - fasilitas, aturan, jadwal tugas, pimpinan kamar;
  - layout 2D;
  - drag-and-drop;
  - maintenance dan WhatsApp;
  - impor spreadsheet;
  - integrasi API karyawan;
  - media/Cloudinary;
  - laporan dan ekspor.
- Aturan bisnis dan edge case.
- Kebutuhan non-fungsional.
- MVP (MoSCoW) dan acceptance criteria.
- Di luar lingkup.
- Pertanyaan terbuka.

### 6.2 `docs/DATABASE.md`

- Glosarium dan hierarki domain.
- Skema saat ini (tabel, kolom, enum, relasi, trigger, RLS).
- ERD Mermaid usulan.
- Tabel usulan dan constraint.
- Aturan kapasitas dan occupancy view.
- Riwayat assignment dan audit log.
- Strategi migrasi baseline dan backfill.
- Indeks dan performa.
- Backup/restore dan retensi.
- Pertanyaan terbuka.

### 6.3 `docs/ARCHITECTURE.md`

- Arsitektur saat ini (diagram).
- Alur data saat ini.
- Arsitektur target usulan.
- Auth dan session.
- Otorisasi dan RLS.
- State ownership (server vs UI vs URL vs form).
- Validasi dan error handling.
- API client, cache, dan optimistic update.
- Integrasi API karyawan.
- Migrasi dan rollback.
- Backup, observability, keamanan.
- Hosting: cloud/on-prem/hybrid, kriteria keputusan.
- Rekomendasi bertahap dan ADR ringkas.

### 6.4 `docs/API_CONTRACTS.md`

- Base URL, versi, format tanggal.
- Auth dan scope.
- Konvensi error, pagination, filter, sorting.
- Endpoint per modul.
- Contoh request/response untuk assign, transfer, move-out, import preview, maintenance.
- Konflik konkurensi (409) dan idempotency.
- Integrasi dan webhook.
- Rate limit dan audit.
- Pertanyaan terbuka.

### 6.5 `docs/MEDIA_CLOUDINARY.md`

- Jenis aset dan klasifikasi.
- Alur signed upload.
- Struktur folder dan penamaan.
- Transformasi dan ukuran.
- Akses publik/privat.
- Lifecycle dan penghapusan.
- Orphan sweep dan rekonsiliasi.
- Keamanan, EXIF, PII.
- Biaya dan monitoring.
- Backup metadata.

### 6.6 `docs/DESIGN_SYSTEM.md`

- Arah merek Floor (berbeda dari GSK).
- Token warna, tipografi, radius, bayangan, spacing.
- Layout dan grid.
- Komponen dan state.
- Tabel dan data padat.
- Form dan validasi.
- Drag-and-drop yang aksesibel.
- Layout 2D.
- Motion.
- Aksesibilitas dan responsif.
- Aturan implementasi Tailwind/shadcn.

### 6.7 `docs/ROADMAP_TASKS.md`

- Prinsip priorisasi.
- MVP dan non-MVP.
- Fase 0–4.
- Task ID, deskripsi, dependensi, acceptance, ukuran.
- Risiko dan mitigasi.
- Keputusan yang dibutuhkan sebelum mulai.

### 6.8 Dokumen bernomor

- Menjadi ringkasan 2–6 halaman per dokumen.
- Wajib menautkan ke kanon.
- Tidak mengulang tabel izin/ERD/API secara lengkap.
- Tetap memuat cukup konteks untuk presentasi manajemen.

---

## 7. Verifikasi

### 7.1 Pemeriksaan otomatis sederhana

- `git diff --stat` → hanya `.md`.
- `git status --short` → tidak ada berkas non-Markdown baru.
- Pencarian tautan relatif yang rusak.
- Pencarian label status yang tidak konsisten.
- Pemeriksaan blok Mermaid dengan parser lokal atau API bila disetujui.

### 7.2 Pemeriksaan manual

- Bahasa Indonesia konsisten; istilah asing dijelaskan.
- Tidak ada angka biaya/SLA/kebijakan tanpa label.
- Setiap dokumen memiliki bagian “Pertanyaan terbuka” atau tautan ke bagian tersebut.
- Tidak ada klaim “real-time”, “RBAC”, atau “API perusahaan” tanpa kualifikasi.
- README tidak menjanjikan perintah yang tidak ada.

### 7.3 Kriteria penerimaan

- Semua dokumen yang diminta ada.
- ERD memisahkan tower/unit/bedroom/bed dan memuat riwayat.
- Setiap peran memiliki alur.
- Arsitektur mencakup auth, state, validasi, error, migrasi, backup, keamanan, integrasi, hosting.
- Cloudinary, impor, drag-and-drop, maintenance/WhatsApp, dan design system tercakup.
- Roadmap memiliki MVP dan dependensi.
- Hanya Markdown yang berubah.

---

## 8. Rencana Diagram Mermaid Cloud

| Diagram    | Nama usulan                       | Isi                                                                        | Biaya    |
| ---------- | --------------------------------- | -------------------------------------------------------------------------- | -------- |
| ERD usulan | `Floor — ERD Usulan`              | Tower, unit, bedroom, bed, employee, assignment, maintenance, media, peran | 1 kredit |
| Alur peran | `Floor — Alur Pengguna per Peran` | Admin, staf fasilitas, pimpinan kamar, penghuni, integrasi                 | 1 kredit |

**Prasyarat:** proyek `WORK` terlihat melalui `GET /v1/projects` dengan akun terautentikasi.

**Status:** `GET /v1/projects` hanya mengembalikan proyek **Personal**; proyek `WORK` tidak terlihat. Pembuatan **ditunda** agar tidak membuat proyek/diagram di tempat yang salah. Total biaya yang diotorisasi: 2 kredit; saldo terakhir 497 kredit (free check).

---

## 9. Risiko Pengerjaan

| Risiko                                          | Mitigasi                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| Dokumen terlalu panjang dan saling bertentangan | Kanon + ringkasan + tautan; hapus klaim duplikat                    |
| Istilah “mess” tetap ambigu                     | Glosarium dan aturan penulisan                                      |
| Data lama tidak mendukung bed                   | Migrasi bertahap + status verifikasi                                |
| Diagram cloud dibuat di proyek salah            | Tunggu konfirmasi akses `WORK`                                      |
| Waktu habis sebelum verifikasi                  | Prioritaskan kanon dan dokumen bernomor; verifikasi bertahap        |
| Perubahan dokumen pengguna tertimpa             | Hanya file baru atau revisi yang disetujui; cek git sebelum menulis |

---

## 10. Keputusan yang Dibutuhkan Sebelum Implementasi

1. Struktur fisik: berapa tower, unit, kamar tidur, dan bed per unit?
2. Apakah “mess” selalu berarti unit, atau kadang gedung?
3. Kebijakan gender dan campuran penghuni.
4. Durasi dan perpanjangan masa tinggal karyawan/kontrak/PKL.
5. Siapa yang boleh menugaskan, memindahkan, mengeluarkan, dan menghapus.
6. Apakah riwayat lama perlu direkonstruksi atau mulai dari peluncuran?
7. Penyedia WhatsApp, biaya, dan persetujuan penerima.
8. Hosting dan tim IT yang bertanggung jawab.
9. Ketersediaan API karyawan dan formatnya.
10. Anggaran dan tenggat yang realistis.
