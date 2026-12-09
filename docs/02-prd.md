# 2. Ringkasan Product Requirements Document (PRD)

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan manajemen. PRD lengkap dan matriks izin penuh ada di [`docs/PRD.md`](./PRD.md).

> **Label:** **Kondisi saat ini (terverifikasi)** · **Usulan** · **Perlu konfirmasi**

---

## 1. Masalah yang Diselesaikan

**Kondisi saat ini (terverifikasi):** DormFlow menyimpan `mess`, `rooms`, dan `employes`. Satu karyawan hanya memiliki satu `roomId`; tidak ada riwayat penugasan, kamar tidur, tempat tidur, tanggal masuk/keluar, fasilitas, maintenance, atau integrasi karyawan. Status kapasitas dihitung dari jumlah penghuni per room dan jumlah room per mess.

**Usulan:** jadikan DormFlow sumber kebenaran untuk tower, unit, kamar tidur, tempat tidur, penghuni, penugasan, fasilitas, dan maintenance.

---

## 2. Pemangku Kepentingan

| Pemangku kepentingan | Kebutuhan utama |
|---|---|
| Manajemen | Laporan hunian, kapasitas, biaya, dan dasar keputusan |
| HRD / People Operations | Data karyawan, status kerja, masa tinggal |
| Pengelola Asrama / Admin | Mengelola tower, unit, penghuni, assignment |
| Staf Fasilitas | Maintenance dan kondisi unit |
| Pimpinan Kamar | Jadwal tugas dan laporan kondisi |
| Karyawan / Magang | Melihat hunian, aturan, dan jadwal sendiri |
| Tim IT | Hosting, keamanan, integrasi, backup |
| Layanan Integrasi | Sinkronisasi data karyawan tanpa assignment |

---

## 3. Peran dan Izin (Usulan)

Simbol: **C** create, **R** read, **U** update, **D** delete/arsip, **A** approve, **—** tidak ada akses.

| Modul | Super Admin | Admin Area | Admin Unit | Staf Fasilitas | Pimpinan Kamar | Penghuni | Auditor |
|---|---|---|---|---|---|---|---|
| Tower | CRUD | R | R | R | — | — | R |
| Unit | CRUD | CRUD (scope) | R | R | R | — | R |
| Kamar tidur/bed | CRUD | CRUD (scope) | R | R | R | — | R |
| Karyawan | CRUD | CRUD (scope) | R | R | R (kamar) | R (diri) | R |
| Assignment | CRUD | CRUD (scope) | CRU (scope) | R | R | R (diri) | R |
| Fasilitas | CRUD | CRUD (scope) | CRU | CRU | R | R | R |
| Maintenance | CRUD | CRUD (scope) | CRU | CRU | CR | CR (diri) | R |
| Impor | CRUD | CRU (scope) | — | — | — | — | R |
| Laporan | R | R (scope) | R (scope) | R | R | R (diri) | R |
| Pengguna/peran | CRUD | — | — | — | — | — | R |

**Aturan:** akses ditolak secara default; scope membatasi tower/unit; penghuni hanya melihat dirinya; integrasi tidak boleh mengubah assignment atau peran; auditor read-only.

**Perlu konfirmasi:** apakah Admin Area dan Admin Unit diperlukan, atau cukup Super Admin + Admin Operasional.

---

## 4. Kebutuhan Fungsional Utama

| Modul | Kebutuhan inti | Prioritas |
|---|---|---|
| Master lokasi | CRUD tower, unit, kamar tidur, bed, lease; occupancy per level | Must |
| Karyawan/magang | CRUD, pencarian, klasifikasi kerja, tanggal masuk/selesai, anti-duplikat | Must |
| Assignment | Assign ke bed, transfer, move-out, planned end, riwayat, cegah konflik | Must |
| Laporan | Occupancy per tower/unit, penghuni akan keluar, ekspor | Must |
| Audit log | Catat perubahan assignment, penghapusan, peran, impor | Must |
| Fasilitas dan aturan | Kondisi fasilitas, aturan hunian dengan masa berlaku | Should |
| Maintenance | Tiket, foto, status, penugasan petugas, riwayat | Should |
| Pimpinan kamar | Penunjukan dengan masa jabatan, satu pemimpin aktif per kamar | Should |
| Impor | CSV/XLSX, pemetaan kolom, pratinjau, validasi, deteksi duplikat | Should |
| Layout 2D | Denah interaktif untuk memilih bed | Should |
| Drag-and-drop | Pemindahan dengan konfirmasi dan aksesibilitas | Should |
| Jadwal tugas | Tugas kebersihan per kamar/penghuni | Could |
| WhatsApp | Notifikasi opsional dengan persetujuan | Could |
| Integrasi API | Sinkronisasi karyawan dan review konflik | Could |

**Perlu konfirmasi:** urutan dan cakupan MVP, terutama impor, layout 2D, dan integrasi API.

**Catatan WhatsApp:** opsi yang layak adalah Cloud API resmi atau BSP resmi; gateway tidak resmi tidak disarankan. Biaya bergantung pada kategori pesan, negara, dan biaya penyedia. Wajib opt-in, opt-out, dan minimalisasi data. Detail ada di PRD §5.8.

---

## 5. Aturan Bisnis Inti

1. Satu penghuni hanya boleh memiliki satu assignment aktif.
2. Satu tempat tidur hanya boleh dihuni satu penghuni aktif.
3. Assignment hanya ke bed aktif di unit aktif dengan lease aktif (kecuali persetujuan khusus).
4. Kapasitas unit dan kamar tidur diturunkan dari jumlah bed aktif.
5. Bed/unit/kamar yang memiliki assignment aktif tidak boleh dihapus keras.
6. Transfer menutup assignment lama dan membuat assignment baru dalam satu transaksi.
7. Move-out menutup assignment, bukan menghapusnya.
8. Penghuni nonaktif tidak otomatis dihapus; assignment harus ditutup dengan alasan.
9. Planned end yang terlewati memicu peringatan, bukan pengeluaran otomatis.
10. Lease berakhir memicu peringatan; penghuni tidak otomatis dikeluarkan.
11. Kapasitas tidak boleh dikurangi di bawah jumlah penghuni aktif tanpa rencana relokasi.
12. Impor hanya untuk data master; tidak boleh membuat assignment.
13. Integrasi tidak boleh mengubah assignment, peran, atau data keuangan.
14. Semua perubahan kritis dicatat di audit log.

---

## 6. Kasus Tepi Penting

| Kasus | Penanganan usulan |
|---|---|
| Dua admin menugaskan bed yang sama | Row lock + partial unique index + `409 Conflict` |
| Transfer pada hari yang sama | Urutkan dengan timestamp; assignment lama ditutup, baru dibuat |
| Karyawan keluar tetapi assignment masih aktif | Tandai perlu tindakan; admin menutup assignment |
| Unit disewakan kembali saat penghuni lama belum keluar | Blokir atau minta keputusan; tampilkan konflik |
| Kapasitas bed dikurangi saat terisi | Tolak; minta relokasi |
| Bed rusak saat dihuni | Buat tiket maintenance; pindahkan sementara dengan riwayat |
| Gender tidak cocok dengan kebijakan unit | Tolak dengan pesan jelas; izin khusus harus tercatat |
| Data impor duplikat | Tampilkan konflik; pengguna memilih lewati/gabung/perbarui |
| Cloudinary berhasil, database gagal | Tandai aset `pending`; jalankan orphan sweep |
| Database berhasil, upload gagal | Tampilkan retry; jangan simpan URL palsu |
| WhatsApp gagal | Simpan di outbox, retry, tampilkan status |

---

## 7. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| Keamanan | RBAC + scope; RLS sebagai lapisan kedua; least privilege; audit |
| Privasi | Minimalisasi PII; akses berbasis kebutuhan; retensi jelas |
| Kinerja | Daftar utama < 2 detik pada data uji; occupancy view terindeks |
| Aksesibilitas | WCAG 2.2 AA; keyboard; fokus; kontras; teks alternatif |
| Responsif | Mobile 360px, tablet 768px, desktop 1280px+ |
| Lokalisasi | Bahasa Indonesia; tanggal `dd/mm/yyyy` atau `dd MMM yyyy`; Asia/Jakarta |
| Backup | Backup dan restore teruji; RPO/RTO perlu konfirmasi |
| Interoperabilitas | API versioned; JSON; integrasi karyawan read-only |

---

## 8. MVP (Usulan)

**Must:** tower/unit/kamar tidur/bed; karyawan/magang; assign, transfer, move-out, riwayat; occupancy dan laporan dasar; peran minimal; audit log; validasi konflik; backup dan keamanan dasar.

**Should:** fasilitas, maintenance, Cloudinary, pimpinan kamar, aturan, impor dengan pratinjau, layout 2D, drag-and-drop, ekspor lanjutan.

**Could:** jadwal tugas, WhatsApp, portal penghuni, integrasi API, analitik prediktif.

**Won't (saat ini):** pembayaran sewa, aplikasi native, absensi/biometrik, kontrak hukum lengkap, payroll.

---

## 9. Pertanyaan Terbuka

1. Siapa pemilik keputusan kebijakan hunian dan gender?
2. Apakah Admin Area dan Admin Unit diperlukan?
3. Apakah penghuni memiliki akun login?
4. Apakah pimpinan kamar ditunjuk admin atau dipilih penghuni?
5. Apakah data lama direkonstruksi?
6. Apakah impor harus tersedia di MVP?
7. Apakah WhatsApp diperlukan di fase awal?
8. Apakah API karyawan tersedia dan siapa pemiliknya?
9. Berapa target RPO/RTO dan retensi data?
10. Apa kriteria “kamar layak” dan SLA maintenance?

---

## 10. Tautan

- PRD lengkap: [`docs/PRD.md`](./PRD.md)
- Model data: [`docs/DATABASE.md`](./DATABASE.md)
- Alur pengguna: [`docs/03-user-flows.md`](./03-user-flows.md)
- API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Roadmap: [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md)
