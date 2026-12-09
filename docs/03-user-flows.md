# 3. Alur Pengguna

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan alur. Aturan dan kontrak detail ada di [`docs/PRD.md`](./PRD.md) dan [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md).

> **Label:** **Kondisi saat ini (terverifikasi)** · **Usulan** · **Perlu konfirmasi**
>
> Diagram di bawah memakai Mermaid dan ditampilkan oleh penampil Markdown yang mendukung Mermaid.

---

## 1. Peta Alur per Peran

```mermaid
flowchart TD
    Login["Login Supabase Auth"] --> Guard{"Profil lengkap?"}
    Guard -->|Belum| Onboarding["Onboarding profil"]
    Guard -->|Sudah| Dashboard["Dashboard sesuai peran"]

    Dashboard --> Admin["Admin Operasional"]
    Dashboard --> Facility["Staf Fasilitas"]
    Dashboard --> Leader["Pimpinan Kamar"]
    Dashboard --> Resident["Penghuni"]
    Dashboard --> Auditor["Auditor"]

    Admin --> A1["Kelola tower, unit, kamar tidur, bed"]
    Admin --> A2["Assign, transfer, move-out"]
    Admin --> A3["Impor dan review konflik"]
    Admin --> A4["Laporan dan audit"]

    Facility --> F1["Fasilitas dan kondisi unit"]
    Facility --> F2["Tiket maintenance"]

    Leader --> L1["Jadwal tugas kamar"]
    Leader --> L2["Lapor kondisi dan kerusakan"]

    Resident --> R1["Lihat hunian sendiri"]
    Resident --> R2["Lihat aturan dan jadwal"]
    Resident --> R3["Lapor masalah"]

    Auditor --> AU1["Lihat data dan audit, read-only"]
```

**Status:** login, onboarding, dan dashboard dasar ada (**Kondisi saat ini**). Pembatasan menu per peran dan seluruh alur baru adalah **Usulan**.

---

## 2. Assign / Move-in Penghuni ke Tempat Tidur (Usulan)

```mermaid
flowchart TD
    A["Admin membuka unit"] --> B["Pilih bed yang tersedia"]
    B --> C{"Bed aktif dan kosong?"}
    C -->|Tidak| D["Tolak 409: bed tidak tersedia"]
    D --> B
    C -->|Ya| E{"Penghuni aktif dan belum punya assignment?"}
    E -->|Tidak| F["Tolak 409: konflik penghuni"]
    F --> A
    E -->|Ya| G{"Gender dan kebijakan unit sesuai?"}
    G -->|Tidak| H["Tolak dengan alasan jelas"]
    H --> A
    G -->|Ya| I["Kunci bed dan penghuni dalam transaksi"]
    I --> J["Buat assignment aktif"]
    J --> K["Catat audit log"]
    K --> L["Occupancy dan dashboard diperbarui"]
```

**Status:** penempatan saat ini hanya mengisi `employes.roomId` tanpa riwayat (**Kondisi saat ini**). Constraint, transaksi, dan audit adalah **Usulan**.

**Penjadwalan:** move-in dapat dicatat dengan tanggal mulai di masa depan dan status `scheduled`; status menjadi `active` setelah check-in dikonfirmasi. Apakah alur ini diperlukan masih **Perlu konfirmasi**.

---

## 3. Transfer Antar Kamar/Unit (Usulan)

```mermaid
flowchart TD
    A["Admin memilih penghuni"] --> B["Lihat assignment aktif"]
    B --> C["Pilih bed tujuan dan tanggal efektif"]
    C --> D{"Bed tujuan tersedia?"}
    D -->|Tidak| E["Tolak 409 dan tampilkan alternatif"]
    E --> C
    D -->|Ya| F["Konfirmasi ringkasan perpindahan"]
    F --> G{"Admin menyetujui?"}
    G -->|Tidak| B
    G -->|Ya| H["Transaksi: tutup assignment lama"]
    H --> I["Buat assignment baru"]
    I --> J["Catat audit dari bed lama ke bed baru"]
    J --> K["Riwayat kedua unit diperbarui"]
```

**Aturan:** assignment lama berstatus `transferred`, assignment baru berstatus `active`; tidak ada celah waktu yang tidak tercatat. Jika transaksi gagal, seluruh perubahan dibatalkan.

**Status:** perpindahan saat ini menimpa `roomId` tanpa riwayat (**Kondisi saat ini**). Alur di atas adalah **Usulan**.

---

## 4. Move-out dan Assignment Kedaluwarsa (Usulan)

```mermaid
flowchart TD
    A["Assignment aktif"] --> B{"Tanggal rencana keluar terlewati?"}
    B -->|Ya| C["Masuk daftar perlu tindakan"]
    B -->|Tidak| D["Tetap aktif"]
    C --> E["Admin meninjau"]
    D --> E
    E --> F{"Keputusan admin"}
    F -->|Perpanjang| G["Perbarui planned end dan catat alasan"]
    F -->|Move-out| H["Tutup assignment: tanggal dan alasan"]
    F -->|Transfer| I["Jalankan alur transfer"]
    H --> J["Bed menjadi tersedia"]
    G --> D
    I --> J
```

**Aturan:** sistem tidak mengeluarkan penghuni otomatis. Assignment yang sudah selesai tetap tersimpan sebagai riwayat. Lease unit yang berakhir juga hanya memicu peringatan.

**Status:** **Usulan**; saat ini tidak ada tanggal masuk/keluar maupun status assignment.

---

## 5. Maintenance dan Fasilitas (Usulan)

```mermaid
flowchart TD
    A["Penghuni atau staf menemukan kerusakan"] --> B["Buat tiket: judul, deskripsi, prioritas"]
    B --> C["Tautkan ke unit, kamar tidur, bed, atau fasilitas"]
    C --> D["Unggah foto via Cloudinary"]
    D --> E["Status open"]
    E --> F["Staf fasilitas mengambil tiket"]
    F --> G["Status in_progress"]
    G --> H{"Perbaikan selesai?"}
    H -->|Ya| I["Catat resolusi dan status resolved"]
    H -->|Tidak| J["Tunda atau eskalasi dengan catatan"]
    J --> G
    I --> K["Riwayat dan laporan diperbarui"]
```

**Aturan:** jika bed ditandai out-of-service, penghuni harus dipindahkan dengan riwayat; status bed tidak boleh dikembalikan otomatis tanpa keputusan admin. Foto tidak boleh memuat data sensitif yang tidak diperlukan.

**Status:** **Usulan**; belum ada tiket maintenance atau integrasi Cloudinary.

---

## 6. Impor Spreadsheet (Usulan)

```mermaid
flowchart TD
    A["Admin mengunggah CSV atau XLSX"] --> B["Petakan kolom ke field"]
    B --> C["Validasi tipe, format, enum, dan referensi"]
    C --> D["Deteksi duplikat internal dan terhadap database"]
    D --> E["Pratinjau: jumlah valid, invalid, konflik"]
    E --> F{"Admin memutuskan"}
    F -->|Batal| G["Tidak ada data ditulis"]
    F -->|Commit| H["Simpan batch dan baris valid yang disetujui"]
    H --> I["Catat error per baris dan audit"]
    I --> J["Unduh laporan error"]
```

**Aturan:** commit harus idempotent, tidak boleh ada commit parsial diam-diam, dan impor tidak boleh membuat assignment. Konflik duplikat ditampilkan untuk dipilih: lewati, gabung, atau perbarui.

**Status:** **Usulan**; saat ini data diinput manual.

---

## 7. Review Integrasi API Karyawan (Usulan)

```mermaid
flowchart TD
    A["Sistem mengambil data dari API perusahaan"] --> B["Petakan external_id dan field"]
    B --> C{"Data cocok dengan master?"}
    C -->|Ya| D["Perbarui field yang diizinkan"]
    C -->|Tidak| E["Buat konflik untuk ditinjau"]
    E --> F["Admin memilih: terima, tolak, atau tunda"]
    D --> G["Catat log sinkronisasi"]
    F --> G
    G --> H["Assignment dan peran tidak berubah"]
```

**Aturan:** integrasi hanya boleh menulis data karyawan; tidak boleh membuat atau mengubah assignment, peran, atau data keuangan. Setiap sinkronisasi harus idempotent dan tercatat.

**Status:** **Perlu konfirmasi**; ketersediaan, format, dan pemilik API perusahaan belum diketahui.

---

## 8. Pimpinan Kamar dan Jadwal Tugas (Usulan)

```mermaid
flowchart TD
    A["Admin menunjuk pimpinan kamar"] --> B["Simpan masa jabatan"]
    B --> C["Pimpinan membuat jadwal tugas"]
    C --> D["Penghuni melihat tugasnya"]
    D --> E{"Tugas selesai?"}
    E -->|Ya| F["Tandai selesai"]
    E -->|Tidak| G["Peringatkan atau laporkan ke staf"]
    F --> H["Riwayat tugas kamar"]
    G --> H
```

**Aturan:** satu pimpinan aktif per kamar; pimpinan harus penghuni aktif di kamar tersebut; masa jabatan berakhir saat pindah atau keluar.

**Status:** **Usulan**; belum ada peran pimpinan kamar atau jadwal tugas.

---

## 9. Penghuni Melihat Hunian Sendiri (Usulan)

```mermaid
flowchart TD
    A["Penghuni login"] --> B["Profil hunian saya"]
    B --> C["Lihat tower, unit, kamar tidur, dan bed"]
    B --> D["Lihat aturan yang berlaku"]
    B --> E["Lihat jadwal tugas saya"]
    B --> F["Laporkan kerusakan"]
    F --> G["Tiket maintenance dibuat"]
```

**Status:** login dan profil dasar ada (**Kondisi saat ini**). Data hunian, aturan, jadwal, dan laporan adalah **Usulan**; apakah penghuni memiliki akun login masih **Perlu konfirmasi**.

---

## 10. Tautan

- Kebutuhan dan aturan: [`docs/PRD.md`](./PRD.md)
- API assignment: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Model data: [`docs/DATABASE.md`](./DATABASE.md)
- Design system dan aksesibilitas: [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)
