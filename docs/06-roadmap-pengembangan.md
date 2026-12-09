# 6. Roadmap Pengembangan

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan roadmap. Task ID, dependensi rinci, dan acceptance ada di [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md).

> **Label:** **Kondisi saat ini (terverifikasi)** · **Usulan** · **Perlu konfirmasi**
>
> Urutan di bawah adalah **usulan**. Ukuran “kecil/besar” bersifat relatif; jangan mengubahnya menjadi tanggal tanpa perencanaan tim.

---

## 1. Prinsip Priorisasi

1. Amankan data dan otorisasi sebelum menambah fitur.
2. Selesaikan model domain inti sebelum tampilan canggih.
3. Jangan menjadikan integrasi atau vendor sebagai blocker MVP.
4. Setiap fase harus memiliki acceptance dan rollback.
5. Fitur yang belum disetujui tetap berstatus **Usulan**.

---

## 2. Fase 0 — Stabilisasi dan Baseline (Usulan)

**Tujuan:** menghilangkan risiko data/keamanan yang akan terbawa ke fase berikutnya.

| Fokus | Hasil |
|---|---|
| Audit otorisasi | Semua action/query memakai `user_id` dan null guard; test negatif lulus |
| Baseline migrasi | Baseline dari skema live; `0000`/`0001` ditandai historis |
| Indeks minimum | `user_id`, `mees_id`, `roomId`, status; tidak ada regresi |
| Perbaikan bug | Tanggal grafik, limit agregat, tautan mati |
| Backup/restore | Runbook dan uji restore di staging |
| Dokumentasi | README dan `.env.example` akurat |

**Ukuran:** kecil–sedang. **Dependensi:** tidak ada; dapat dimulai segera setelah disetujui.

---

## 3. Fase 1 — Domain Inti / MVP (Usulan)

**Tujuan:** mengganti `mess/rooms/employes` menjadi tower/unit/kamar tidur/bed dengan assignment historis.

| Fokus | Hasil |
|---|---|
| Glosarium | Tower, unit, kamar tidur, bed, assignment disetujui |
| Skema | `towers`, `units`, `bedrooms`, `beds`, `leases`, `employees`, `assignments` |
| Backfill | `mess` → `towers`, `rooms` → `units`, `employes` → `employees` |
| Assignment | Assign, transfer, move-out atomik; konflik `409`; audit |
| UI | Daftar/detail occupancy; riwayat per penghuni dan per bed |
| Peran | RBAC + scope minimum |
| Laporan | Occupancy dan penghuni akan keluar |
| Cutover | Migrasi produksi dengan backup dan rollback plan |

**Ukuran:** besar. **Dependensi:** Fase 0 dan persetujuan glosarium/denah.

**Jangan mulai** backfill assignment sebelum denah kamar tidur/bed dikonfirmasi. Data yang belum jelas harus ditandai `needs_review`, bukan ditebak.

---

## 4. Fase 2 — Operasional Asrama (Usulan)

**Tujuan:** menambahkan operasional harian setelah domain inti stabil.

| Fokus | Hasil |
|---|---|
| Fasilitas | CRUD fasilitas per unit/kamar dan kondisi |
| Maintenance | Tiket, status, assignee, resolusi |
| Media | Cloudinary signed upload dan metadata |
| Aturan | Aturan hunian dengan masa berlaku |
| Pimpinan kamar | Satu pemimpin aktif per kamar |
| Impor | Spreadsheet dengan pratinjau, validasi, deteksi duplikat |
| Ekspor | Excel/CSV dengan filter konsisten |
| Layout 2D | Denah dasar, klik bed, akses keyboard |
| Drag-and-drop | Assignment dengan konfirmasi dan rollback |
| Notifikasi | Notifikasi in-app |

**Ukuran:** besar. **Dependensi:** Fase 1 selesai; kebijakan operasional dan vendor disetujui.

---

## 5. Fase 3 — Penghuni dan Komunikasi (Usulan)

| Fokus | Hasil |
|---|---|
| Portal penghuni | Hunian, aturan, jadwal; hanya data sendiri |
| Laporan masalah | Penghuni dapat membuat tiket |
| Jadwal tugas | Tugas per kamar/penghuni dan status |
| WhatsApp | Outbox, template, retry, opt-out |
| Pengingat expiry | Notifikasi sesuai jadwal |
| Analitik | Tren occupancy yang dapat dipertanggungjawabkan |

**Ukuran:** sedang–besar. **Dependensi:** Fase 2, kebijakan privasi, dan persetujuan vendor WhatsApp.

---

## 6. Fase 4 — Integrasi dan Infrastruktur (Usulan)

| Fokus | Hasil |
|---|---|
| Kontrak API karyawan | Disetujui pemilik API |
| Sinkronisasi | Idempotent, run log, konflik untuk review |
| Hosting | Evaluasi cloud/on-premises/hybrid |
| Migrasi hosting | Restore dan cutover teruji |
| SSO/MFA | Jika diperlukan |
| Observability | Log, metrik, alert |

**Ukuran:** besar–sangat besar. **Dependensi:** API HR tersedia, keputusan hosting, dan tim IT.

**Jangan mulai** integrasi sebelum API dan pemilik data disepakati. **Jangan pindah hosting** sebelum aplikasi stabil dan backup teruji.

---

## 7. Urutan Kritis

```text
F0 stabilisasi
  → F1 glosarium dan skema
  → F1 assignment dan UI
  → F1 cutover
  → F2 operasional
  → F3 penghuni dan komunikasi
  → F4 integrasi dan hosting
```

---

## 8. Risiko Roadmap

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Denah kamar/bed tidak lengkap | Backfill tertunda | Survei unit; tandai `needs_review` |
| Keputusan peran lambat | UI/API berubah | Tetapkan peran minimum MVP |
| Scope melebar | MVP tidak selesai | Kunci Must/Should/Could |
| API HR tidak tersedia | F4 tertunda | Jangan jadikan blocker MVP |
| Vendor belum disetujui | F2/F3 tertunda | Mulai dari fitur tanpa vendor |
| Migrasi produksi gagal | Kehilangan data | Backup, staging, rollback, cutover |
| Tim tidak punya kapasitas | Kualitas turun | Prioritaskan F0+F1; tunda F2+ |
| Hosting berubah di tengah jalan | Rework | Pisahkan keputusan hosting dari model data |

---

## 9. Definition of Done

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

## 10. Keputusan Sebelum Mulai

1. Setujui glosarium dan hierarki fisik.
2. Setujui peran minimum MVP.
3. Setujui kebijakan gender dan masa tinggal.
4. Setujui apakah data lama direkonstruksi.
5. Setujui hosting dan tim pengelola.
6. Setujui anggaran vendor Cloudinary/WhatsApp.
7. Setujui target RPO/RTO.
8. Setujui pemilik keputusan produk.

---

## 11. Tautan

- Roadmap dan task lengkap: [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)
- Kebutuhan: [`docs/PRD.md`](./PRD.md)
- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- Database: [`docs/DATABASE.md`](./DATABASE.md)
