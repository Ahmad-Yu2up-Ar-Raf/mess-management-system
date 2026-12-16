# 5. Keamanan, Hosting, dan Integrasi

**PT Four Best Synergy — Sistem Manajemen Mess dan Penghuni**
**Status:** pertimbangan usulan. Belum ada keputusan pengadaan.
**Tanggal:** 16 Desember 2026.

> Angka biaya, SLA, dan nama vendor tidak diisi karena belum ada keputusan atau data resmi.

---

## 1. Data pribadi dan keamanan akses

Sistem akan menyimpan data pribadi karyawan dan magang: nama, nomor identitas, kontak, lokasi hunian, dan riwayat penempatan. Karena itu, akses harus diatur sejak awal.

Prinsip yang diusulkan:

1. **Minimalisasi data.** Simpan hanya data yang diperlukan untuk operasional.
2. **Akses sesuai peran.** Admin hanya mengelola lokasi yang ditugaskan; penghuni hanya melihat data dirinya.
3. **Riwayat perubahan.** Perubahan penting dicatat: siapa, kapan, dan apa yang diubah.
4. **Data pribadi dilindungi.** NIK, telepon, alamat, dan foto hanya untuk peran berwenang.
5. **Data tidak dihapus sembarangan.** Data yang memiliki riwayat diarsipkan sesuai kebijakan retensi.

**Perlu konfirmasi:** kebijakan retensi data, dasar pemrosesan data pribadi, dan siapa yang berwenang menyetujui akses.

---

## 2. Pilihan hosting

| Aspek | Cloud terkelola | On-premises | Hybrid |
| --- | --- | --- | --- |
| Kecepatan mulai | Cepat | Lambat | Sedang |
| Perawatan | Vendor | Tim IT perusahaan | Dibagi |
| Kendali data | Terbatas pada kebijakan vendor | Penuh | Sebagian besar |
| Ketergantungan internet | Tinggi | Rendah | Sedang |
| Kebutuhan tim IT | Rendah | Tinggi | Sedang |
| Biaya awal | Langganan | Perangkat + operasional | Campuran |

**Usulan awal:** gunakan cloud terkelola untuk pilot agar tim fokus pada kebenaran data dan alur kerja. Rancang data agar dapat dipindahkan jika perusahaan memilih on-premises di kemudian hari. Keputusan hosting **belum diambil** dan perlu mempertimbangkan kebijakan data perusahaan.

---

## 3. Integrasi data karyawan (opsional)

Jika perusahaan memiliki sistem HR dengan API, data karyawan dapat diambil secara otomatis agar tidak perlu input ganda.

Batas yang diusulkan:

- Arah data: sistem HR → sistem mess.
- Data yang diambil: identitas, status kerja, tanggal masuk/selesai, unit kerja.
- Sistem mess **tidak** mengubah data HR.
- Konflik data ditampilkan untuk ditinjau admin, bukan digabung otomatis.
- Integrasi **bukan** syarat untuk memulai pilot.

**Perlu konfirmasi:** ketersediaan API, format, pemilik data, dan siapa yang bertanggung jawab jika terjadi perbedaan data.

---

## 4. Notifikasi WhatsApp (opsional)

WhatsApp dapat dipakai untuk mengingatkan tanggal keluar, jadwal tugas, atau status perbaikan.

Ketentuan yang diusulkan:

- Gunakan penyedia resmi (WhatsApp Cloud API atau Business Solution Provider resmi).
- Penerima harus memberikan persetujuan dan dapat berhenti berlangganan.
- Pesan memakai template yang disetujui dan hanya memuat informasi yang diperlukan.
- Status pengiriman dicatat; kegagalan tidak hilang tanpa jejak.
- Biaya bergantung penyedia dan kategori pesan — **perlu konfirmasi**.

Alternatif yang lebih murah untuk tahap awal: notifikasi di dalam aplikasi dan email.

---

## 5. Keputusan yang dibutuhkan

1. Apakah data penghuni boleh disimpan di cloud, atau harus di jaringan perusahaan?
2. Siapa pemilik infrastruktur, backup, dan pemulihan data?
3. Berapa lama data pribadi disimpan?
4. Apakah API karyawan tersedia dan siapa pemiliknya?
5. Apakah WhatsApp termasuk kebutuhan tahap awal?
6. Apakah kredensial yang pernah terekspos sudah dicabut dan diganti?

---

## 6. Tautan

- Arsitektur teknis: [`docs/context/04-architecture.md`](../context/04-architecture.md)
- Integrasi: [`docs/context/09-integrations.md`](../context/09-integrations.md)
- Rencana pengembangan: [06-roadmap-dan-estimasi.md](06-roadmap-dan-estimasi.md)
