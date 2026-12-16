# 4. Konsep Data

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** usulan konseptual. Bukan skema final dan bukan migrasi.
**Tanggal:** 16 Desember 2026.

> Bagian ini menjelaskan **hubungan data dalam bahasa sederhana**. Rincian kolom dan aturan teknis ada di [`docs/context/07-database.md`](../context/07-database.md).

---

## 1. Hierarki

```mermaid
flowchart TD
    M["Mess / Gedung"] --> U["Unit"]
    U --> K["Kamar"]
    K --> T["Tempat tidur"]
    T --> P["Penghuni"]
    P --> R["Riwayat penempatan"]
```

| Konsep | Arti | Contoh |
| --- | --- | --- |
| Mess | Lokasi/gedung hunian yang dikelola perusahaan | Mess Melati |
| Unit | Unit hunian di dalam mess | Unit M-1203 |
| Kamar | Ruang tidur di dalam unit | Kamar A |
| Tempat tidur | Slot tidur fisik, termasuk tempat tidur bertingkat | A-01, A-02 |
| Penghuni | Karyawan atau magang yang ditempatkan | Budi |
| Penempatan | Hubungan penghuni dengan tempat tidur | Budi di A-01 |
| Riwayat | Catatan penempatan dari waktu ke waktu | Budi pindah dari A-01 ke B-02 |

**Penting:** penghuni bukan akun login. Satu penghuni bisa ada tanpa akun aplikasi, dan seorang admin bisa memiliki akun tanpa menjadi penghuni.

---

## 2. Hubungan inti

```mermaid
erDiagram
    MESS ||--o{ UNIT : "memiliki"
    UNIT ||--o{ KAMAR : "memiliki"
    KAMAR ||--o{ TEMPAT_TIDUR : "memiliki"
    PENGHUNI ||--o{ PENEMPATAN : "ditempatkan"
    TEMPAT_TIDUR ||--o{ PENEMPATAN : "dihuni"
    UNIT ||--o{ FASILITAS : "memiliki"
    UNIT ||--o{ LAPORAN_KERUSAKAN : "memiliki"
    KAMAR ||--o{ JADWAL_TUGAS : "memiliki"
```

Cara membaca:

- Satu mess memiliki banyak unit.
- Satu unit memiliki banyak kamar dan banyak fasilitas.
- Satu kamar memiliki banyak tempat tidur dan jadwal tugas.
- Satu tempat tidur dapat memiliki banyak penempatan **sepanjang waktu**, tetapi hanya satu yang aktif.
- Satu penghuni dapat memiliki banyak penempatan **sepanjang waktu**, tetapi hanya satu yang aktif.

---

## 3. Contoh sederhana

1. Mess Melati memiliki Unit M-1203.
2. Unit M-1203 memiliki Kamar A dan Kamar B.
3. Kamar A memiliki tempat tidur A-01 dan A-02.
4. Budi ditempatkan di A-01 mulai 1 Februari 2027, dengan rencana keluar 31 Juli 2027.
5. Pada 1 Mei 2027, Budi pindah ke B-02.
6. Penempatan di A-01 ditutup dengan alasan "pindah"; penempatan di B-02 dimulai.
7. Riwayat Budi menampilkan kedua penempatan tersebut.

---

## 4. Aturan data

1. **Satu penempatan aktif per penghuni.** Penghuni tidak boleh berada di dua tempat tidur sekaligus.
2. **Satu penghuni aktif per tempat tidur.** Tempat tidur tidak boleh dihuni dua orang.
3. **Riwayat tidak dihapus.** Perpindahan dan keluarnya menutup penempatan lama, bukan menghapusnya.
4. **Kapasitas dihitung.** Kapasitas unit dan kamar berasal dari jumlah tempat tidur aktif.
5. **Data yang memiliki riwayat tidak dihapus permanen.** Gunakan status tidak aktif atau arsip.
6. **Masa sewa unit berbeda dari masa tinggal penghuni.** Keduanya dicatat terpisah.

---

## 5. Yang perlu dikonfirmasi

1. Apakah satu mess selalu berupa satu gedung, atau bisa berupa beberapa unit terpisah?
2. Berapa jumlah kamar per unit dan tempat tidur per kamar yang umum?
3. Apakah tempat tidur bertingkat digunakan di semua lokasi?
4. Apakah denah setiap unit tersedia dan dalam format apa?
5. Apakah data lama direkonstruksi, atau riwayat dimulai saat sistem diluncurkan?
6. Apakah unit kosong tetap dicatat?
7. Apakah fasilitas melekat pada unit, kamar, atau tempat tidur?

---

## 6. Tautan

- Rincian teknis: [`docs/context/07-database.md`](../context/07-database.md)
- Alur penempatan: [02-peran-dan-alur.md](02-peran-dan-alur.md)
- Fitur: [03-fitur.md](03-fitur.md)
