# 3. Alur Pengguna (User Flows)

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md` dan `02-prd.md`.

---

## Convensi Status

- **Current (verified):** Alur yang sudah ada di aplikasi Manajemen Mess saat ini.
- **Proposed:** Alur baru yang diusulkan.
- **Needs confirmation:** Detail yang perlu disetujui oleh pemangku kepentingan.

Semua diagram menggunakan Mermaid.

---

## 1. Alur Admin Sistem

Admin mengelola seluruh data mess, kamar, karyawan, dan pengaturan akses.

```mermaid
flowchart TD
    A[Mulai: Login Admin] --> B[Dashboard: ringkasan kapasitas mess & kamar]
    B --> C{Pilih aksi}
    C -->|Kelola Mess| D[Tambah/Ubah/Nonaktifkan mess]
    C -->|Kelola Kamar| E[Tambah/Ubah kamar di mess]
    C -->|Kelola Karyawan| F[Tambah/Ubah data karyawan & magang]
    C -->|Lihat Laporan| G[Laporan kapasitas & distribusi]
    D --> B
    E --> B
    F --> H[Tetapkan pindahkan karyawan ke kamar]
    H --> I[Simpan riwayat penugasan kamar]
    I --> B
    G --> B
```

**Tangkung jawab admin:** menambah mess baru, menetapkan kapasitas kamar, memindahkan karyawan antar kamar, mengelola hak akses pengguna.

**Status:** Dasar login dan dashboard ada (**Current**). Riwayat penugasan dan manajemen kamar detail adalah **Proposed**.

---

## 2. Alur Staf Fasilitas / Gudang

Staf memantau kondisi fisik asrama: fasilitas kamar, aturan, dan kepatuhan.

```mermaid
flowchart TD
    A[Mulai: Login Staf Fasilitas] --> B[Daftar kamar yang dipantau]
    B --> C[Pilih kamar]
    C --> D[Lihat fasilitas & aturan kamar]
    D --> E{Perlu pembaruan?}
    E -->|Ya| F[Perbarui status fasilitas: baik / rusak / diperbaiki]
    E -->|Tidak| G[Selesai]
    F --> G
    C --> H[Laporkan kondisi kamar ke pimpinan kamar]
    H --> B
```

**Tangkung jawab staf fasilitas:** memantau dan memperbarui status fasilitas kamar, melaporkan kerusakan, memastikan aturan hunian dipatuhi.

**Status:** **Proposed** (belum ada di aplikasi saat ini).

---

## 3. Alur Pimpinan Kamar (Room Leader)

Pimpinan kamar mengelola jadwal tugas harian dan melaporkan kondisi kamar.

```mermaid
flowchart TD
    A[Mulai: Login Pimpinan Kamar] --> B[Dashboard tugas kamar saya]
    B --> C[Lihat jadwal tugas kebersihan harian/mingguan]
    C --> D[Tetapkan tugas kepada penghuni kamar]
    D --> E[Pantau penyelesaian tugas]
    E --> F{Semua tugas selesai?}
    F -->|Ya| G[Tandai kamar layak]
    F -->|Tidak| H[Peringatkan penghuni / laporkan ke staf]
    G --> B
    H --> B
    B --> I[Laporkan kondisi kamar & kerusakan]
    I --> B
```

**Tangkung jawab pimpinan kamar:** membuat dan memantau jadwal tugas kamar, menjadi kontak utama untuk kondisi kamar.

**Status:** **Proposed** (peran pimpinan kamar belum ada di aplikasi saat ini).

---

## 4. Alur Karyawan dan Magang (PKL)

Karyawan melihat data hunian dan aturan tempat tinggalnya.

```mermaid
flowchart TD
    A[Mulai: Login Karyawan / Magang] --> B[Profil hunian saya]
    B --> C[Lihat detail kamar & mess tempat tinggal]
    C --> D[Lihat aturan hunian kamar]
    C --> E[Lihat jadwal tugas kamar saya]
    D --> F[Selesai]
    E --> F
```

**Tangkung jawab karyawan/magang:** mengikuti aturan kamar, menyelesaikan tugas yang ditetapkan, melaporkan kerusakan kepada pimpinan kamar.

**Status:** Login dan profil dasar ada (**Current**). Lihat aturan dan jadwal tugas kamar adalah **Proposed**.

---

## 5. Alur Integrasi Sistem (API Karyawan Perusahaan)

Data karyawan dari API perusahaan disinkronkan ke sistem asrama.

```mermaid
flowchart TD
    A[API Perusahaan: data karyawan terbaru] --> B[Sistem Asrama: ambil data via API]
    B --> C{Data cocok?}
    C -->|Ya| D[Sinkronkan: nama, NIK, status karyawan]
    C -->|Tidak| E[Tandai untuk ditinjau admin]
    D --> F[Buat/perbarui profil karyawan di sistem asrama]
    E --> G[Admin meninjau & menyetujui manual]
    G --> F
    F --> H[Karyawan dapat ditugaskan ke kamar]
```

**Catatan keamanan:** integrasi API hanya boleh menulis data karyawan, tidak boleh mengubah akses atau hapus data hunian yang ada.

**Status:** **Needs confirmation** — belum diketahui apakah perusahaan memiliki API karyawan dan format datanya.

---

## 6. Alur Pindah Kamar (Riwayat Penugasan)

Saat karyawan dipindahkan dari kamar lama ke kamar baru.

```mermaid
flowchart TD
    A[Admin pilih karyawan] --> B[Pilih kamar tujuan]
    B --> K{Kamar tujuan masih ada slot?}
    K -->|Tidak| L[Tolak: kamar penuh, pilih kamar lain]
    K -->|Ya| M[Catat tanggal selesai di kamar lama]
    M --> N[Buat catatan penugasan baru di kamar tujuan dengan tanggal mulai]
    N --> O[Perbarui kamar saat ini karyawan = kamar tujuan]
    O --> P[Simpan riwayat penugasan kamar]
    P --> Q[Selesai]
    L --> B
```

**Status:** Pindah kamar saat ini hanya menimpa `roomId` tanpa riwayat (**Current**). Alur dengan riwayat penugasan adalah **Proposed**.

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Login Supabase Auth, `profiles.id = auth.users.id` | `src/db/schema.ts` | **Current (verified)** |
| Admin mengelola mess, kamar, karyawan | `src/app/dashboard/*` | **Current (verified)** |
| Setiap karyawan hanya punya satu `roomId`, tanpa riwayat | `src/db/schema.ts`, `src/db/relations.ts` | **Current (verified)** |
| Fasilitas kamar, aturan, jadwal tugas, pimpinan kamar belum ada | Audit kode | **Current (verified)** |
| Semua alur di atas kecuali yang ditandai Current | Usulan | **Proposed** |
| Integrasi API karyawan perusahaan | `docs/TASK.md` | **Needs confirmation** |
