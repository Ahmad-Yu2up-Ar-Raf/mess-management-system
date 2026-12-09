# Media dan Cloudinary — DormFlow

**Status:** usulan alur media; Cloudinary belum diimplementasikan.
**Tanggal:** 9 Desember 2026.
**Terkait:** [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md), [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md), [`docs/DATABASE.md`](./DATABASE.md).

> Cloudinary menyimpan file di luar database. Database hanya menyimpan metadata dan referensi. Jangan pernah menganggap Cloudinary sebagai backup database.

---

## 1. Tujuan

1. Menyimpan foto unit, fasilitas, dan bukti maintenance secara terstruktur.
2. Menjaga privasi foto yang berkaitan dengan penghuni atau kerusakan.
3. Menghindari file yatim dan biaya penyimpanan yang tidak terkendali.
4. Menyediakan URL yang stabil dan transformasi yang konsisten.
5. Memungkinkan penghapusan/arsip sesuai kebijakan retensi.

---

## 2. Jenis Aset

| Jenis | Contoh | Akses usulan | Retensi usulan |
|---|---|---|---|
| Foto unit | Kondisi ruang, dapur, kamar mandi | Privat/terautentikasi | Selama unit aktif + periode audit |
| Foto fasilitas | AC, kasur, lemari | Privat | Selama fasilitas aktif |
| Bukti maintenance | Foto kerusakan, sebelum/sesudah | Privat | Sampai tiket selesai + periode audit |
| Dokumen sewa | Kontrak, addendum | **Privat ketat** | Sesuai kebijakan kontrak |
| Foto publik | Galeri umum (jika ada) | Publik | Sampai dicabut |
| Avatar pengguna | Foto profil | Publik/privat sesuai kebijakan | Sampai akun dihapus |

**Perlu konfirmasi:** apakah dokumen sewa disimpan di Cloudinary atau di sistem dokumen terpisah. Jika disimpan, gunakan akses `authenticated` dan URL bertanda tangan.

---

## 3. Arsitektur Upload

### 3.1 Signed upload langsung dari browser

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as DormFlow API
    participant C as Cloudinary
    participant D as Database

    B->>A: POST /media/signature (entity, tipe)
    A->>A: validasi izin + tentukan folder/public_id
    A-->>B: signature, timestamp, folder, public_id, upload_url
    B->>C: POST file + signature
    C-->>B: secure_url, public_id, metadata
    B->>A: POST /media (daftarkan aset)
    A->>D: simpan media_assets (status=attached)
    A-->>B: metadata aset
```

**Alasan signed upload:** file tidak melewati server aplikasi; mengurangi beban dan menghindari penyimpanan sementara. Server tetap mengontrol folder, nama, dan validasi.

### 3.2 Aturan signature

- Signature dibuat server-side dengan API secret; secret tidak pernah dikirim ke browser.
- `folder` dan `public_id` ditentukan server, bukan pengguna.
- `timestamp` memiliki masa berlaku pendek (usulan 10 menit).
- `allowed_formats` dibatasi (`jpg`, `jpeg`, `png`, `webp`, `pdf` untuk dokumen).
- `max_file_size` divalidasi di server dan Cloudinary.
- `overwrite=false` untuk mencegah penimpaan.
- `use_filename=false`, `unique_filename=true`.

### 3.3 Validasi file

| Aspek | Usulan |
|---|---|
| Ukuran gambar | Maksimum 10 MB (perlu konfirmasi) |
| Ukuran dokumen | Maksimum 20 MB (perlu konfirmasi) |
| Format gambar | JPEG, PNG, WebP |
| Format dokumen | PDF (jika diperlukan) |
| Dimensi minimum | 640×480 untuk foto unit |
| Dimensi maksimum | 8000×8000 |
| EXIF | Hapus metadata lokasi/perangkat |
| Virus scan | Jika dokumen diunggah, pertimbangkan pemindaian |
| Nama file | Jangan gunakan nama asli yang mengandung PII |

---

## 4. Struktur Folder dan Penamaan

```text
dormflow/
  {owner_id}/
    towers/{tower_code}/
      units/{unit_code}/
        gallery/{uuid}
        facilities/{facility_id}/{uuid}
        maintenance/{ticket_id}/{uuid}
        documents/{lease_id}/{uuid}
    employees/{employee_id}/avatar/{uuid}
```

Aturan:

- Gunakan kode yang aman (huruf kecil, angka, tanda hubung).
- Jangan memakai nama penghuni, NIK, atau email di path.
- `public_id` mengandung UUID agar tidak mudah ditebak dan tidak bentrok.
- Folder ditentukan server; pengguna tidak dapat memilih folder bebas.
- Untuk multi-owner, `owner_id` wajib berada di awal path.

---

## 5. Transformasi

| Kebutuhan | Transformasi usulan |
|---|---|
| Thumbnail tabel | `c_fill,w_160,h_120,q_auto,f_auto` |
| Kartu unit | `c_fill,w_640,h_480,q_auto,f_auto` |
| Foto detail | `c_limit,w_1600,q_auto,f_auto` |
| Foto maintenance | `c_limit,w_1200,q_auto,f_auto` |
| Avatar | `c_fill,g_face,w_96,h_96,q_auto,f_auto` |
| Dokumen | Tanpa transformasi gambar; akses privat |

Aturan:

- Gunakan `f_auto,q_auto` untuk menghemat bandwidth.
- Jangan meng-upscale gambar kecil.
- Batasi jumlah transformasi turunan; buat hanya yang dipakai.
- Simpan `secure_url` dasar, bukan URL transformasi yang di-hardcode di database.
- Untuk foto bukti, pertahankan versi asli selama masa audit.

---

## 6. Akses dan Privasi

| Mode | Penggunaan | Catatan |
|---|---|---|
| `public` | Galeri yang memang dipublikasikan | Tidak boleh berisi PII |
| `authenticated` | Foto unit, maintenance, dokumen | URL bertanda tangan dengan masa berlaku |
| `private` | Dokumen sangat sensitif | Akses melalui backend, bukan URL langsung |

**Aturan:**

- Foto yang menunjukkan orang harus memiliki dasar penggunaan dan persetujuan.
- Jangan menampilkan nomor unit + nama penghuni di URL publik.
- Metadata EXIF (lokasi) harus dihapus.
- Log akses ke dokumen sensitif.
- Saat penghuni pindah, foto lama tidak otomatis menjadi publik.
- Hapus/arsipkan foto sesuai retensi; jangan menyimpan selamanya tanpa alasan.

---

## 7. Lifecycle Aset

```text
pending → attached → archived → deleted
   │          │
   │          └── dipakai di entity
   └── upload selesai, belum didaftarkan
```

| Status | Arti | Aksi |
|---|---|---|
| `pending` | File ada di Cloudinary, metadata belum lengkap | Rekonsiliasi/orphan sweep |
| `attached` | Terhubung ke entity | Tampil di UI |
| `archived` | Tidak aktif, masih disimpan | Sembunyikan; tetap dapat dipulihkan |
| `deleted` | Ditandai hapus | Hapus dari Cloudinary setelah grace period |

### 7.1 Penghapusan

1. Pengguna meminta hapus → status `archived`.
2. Setelah grace period (usulan 30 hari; perlu konfirmasi), job menghapus dari Cloudinary.
3. Hapus metadata atau tandai `deleted_at`.
4. Audit log mencatat aktor dan alasan.
5. Jangan menghapus aset yang masih dirujuk tiket aktif atau kewajiban audit.

### 7.2 Orphan sweep

- Job berkala membandingkan `media_assets` dengan Cloudinary.
- File `pending` lebih dari 24 jam dan tidak terdaftar → hapus.
- Metadata `attached` yang filenya hilang → tandai `missing`, tampilkan placeholder.
- Jalankan minimal mingguan; log hasilnya.

### 7.3 Rekonsiliasi

- Cloudinary webhook (jika tersedia) dapat memberi notifikasi upload/delete.
- Jangan mengandalkan webhook saja; sediakan pull reconciliation.
- Simpan `etag`/`version` untuk mendeteksi perubahan.

---

## 8. Kegagalan dan Pemulihan

| Skenario | Penanganan |
|---|---|
| Upload Cloudinary berhasil, request daftar gagal | Aset `pending`; job rekonsiliasi menautkan atau menghapus |
| Upload gagal | Tampilkan error; jangan simpan URL |
| Signature kedaluwarsa | Minta signature baru; jangan ulangi dengan signature lama |
| File terlalu besar | Tolak sebelum upload; tampilkan batas |
| Koneksi terputus | Retry dengan idempotency; cek apakah file sudah ada |
| Cloudinary down | Tampilkan fallback; antrekan upload |
| Metadata DB hilang | Rekonsiliasi dari Cloudinary + audit |
| File dihapus manual di dashboard | Tandai `missing`; jangan tampilkan broken image |

---

## 9. Biaya dan Monitoring

Cloudinary biasanya menagih berdasarkan penyimpanan, transformasi, dan bandwidth. **Jangan mengarang angka.** Yang perlu dipantau:

- Jumlah aset dan total ukuran.
- Jumlah transformasi per bulan.
- Bandwidth delivery.
- Aset yatim dan duplikat.
- Aset yang tidak pernah diakses.
- Penggunaan add-on (misalnya akses privat, pemindaian).

**Usulan pengendalian:**

- Kompresi sebelum upload di browser bila memungkinkan.
- Batas ukuran dan jumlah foto per entitas.
- Hapus aset yatim.
- Gunakan transformasi yang perlu saja.
- Tinjau penggunaan bulanan.
- Tetapkan kuota per owner/modul.

**Perlu konfirmasi:** paket Cloudinary, anggaran, dan apakah ada vendor lain yang disetujui.

---

## 10. Backup dan Retensi

- Cloudinary bukan backup database; metadata tetap harus dibackup.
- Untuk aset yang wajib diaudit, pertimbangkan ekspor periodik ke penyimpanan perusahaan.
- Simpan `public_id`, `secure_url`, `version`, `created_at`, dan checksum.
- Uji restore metadata dan akses setelah pemulihan.
- Retensi mengikuti kebijakan perusahaan dan kewajiban hukum yang berlaku; **belum ditetapkan**.

---

## 11. Acceptance Criteria

- Upload hanya dapat dilakukan setelah izin dan signature server valid.
- Folder dan `public_id` tidak dapat dikontrol pengguna.
- Aset privat tidak dapat diakses tanpa URL bertanda tangan.
- File yang dihapus tidak lagi tampil dan metadata mencatat `deleted_at`.
- Orphan sweep berjalan dan menghasilkan log.
- Tidak ada PII di path atau nama file.
- Ukuran/format divalidasi di klien dan server.
- Foto maintenance dapat ditautkan ke tiket dan ditampilkan sesuai izin.

---

## 12. Pertanyaan Terbuka

1. Apakah Cloudinary disetujui untuk data penghuni?
2. Apakah dokumen sewa disimpan di Cloudinary?
3. Berapa batas ukuran dan jumlah foto per entitas?
4. Berapa masa retensi foto maintenance dan dokumen?
5. Siapa yang boleh menghapus aset?
6. Apakah perlu watermark atau tanda tangan digital?
7. Apakah ada kebutuhan penyimpanan on-premises untuk dokumen sensitif?
8. Apakah anggaran Cloudinary sudah ditetapkan?

---

## 13. Tautan Terkait

- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- API media: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Data: [`docs/DATABASE.md`](./DATABASE.md)
- Kebutuhan: [`docs/PRD.md`](./PRD.md)
