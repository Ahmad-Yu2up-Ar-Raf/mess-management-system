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

Ketentuan rinci mengenai retensi data, dasar pemrosesan data pribadi, dan wewenang persetujuan akses dicatat pada `08-pertanyaan-konfirmasi.pdf`.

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

**Usulan awal:** gunakan cloud terkelola untuk pilot agar tim fokus pada kebenaran data dan alur kerja. Data dirancang agar dapat dipindahkan jika perusahaan memilih on-premises di kemudian hari. Pilihan hosting final dan pemilik infrastruktur dicatat pada `08-pertanyaan-konfirmasi.pdf`.

---

## 3. Integrasi data karyawan (opsional)

Jika perusahaan memiliki sistem HR dengan API, data karyawan dapat diambil secara otomatis agar tidak perlu input ganda.

Batas yang diusulkan:

- Arah data: sistem HR → sistem mess.
- Data yang diambil: identitas, status kerja, tanggal masuk/selesai, unit kerja.
- Sistem mess **tidak** mengubah data HR.
- Konflik data ditampilkan untuk ditinjau admin, bukan digabung otomatis.
- Integrasi **bukan** syarat untuk memulai pilot dan bergantung pada ketersediaan API di perusahaan.

Pertanyaan mengenai ketersediaan dan pemilik API dicatat pada `08-pertanyaan-konfirmasi.pdf`.

---

## 4. Notifikasi WhatsApp (opsional)

WhatsApp dapat dipakai untuk mengingatkan tanggal keluar, jadwal tugas, atau status perbaikan.

Ketentuan yang diusulkan:

- Gunakan penyedia resmi (WhatsApp Cloud API atau Business Solution Provider resmi).
- Penerima harus memberikan persetujuan dan dapat berhenti berlangganan.
- Pesan memakai template yang disetujui dan hanya memuat informasi yang diperlukan.
- Status pengiriman dicatat; kegagalan tidak hilang tanpa jejak.
- Struktur biaya mengikuti penyedia dan kategori pesan yang dipilih.

Alternatif yang lebih murah untuk tahap awal adalah notifikasi di dalam aplikasi dan email. Ketentuan penyedia dan anggaran dicatat pada `08-pertanyaan-konfirmasi.pdf`.

---

## 5. Tindakan keamanan yang disarankan

1. Kredensial yang pernah terekspos harus dicabut dan diganti.
2. Rahasia aplikasi disimpan di pengelola rahasia, bukan di repositori atau dokumen.
3. Backup data dijadwalkan, dienkripsi, dan diuji pemulihannya.
4. Akses ke data pribadi dibatasi sesuai peran dan wilayah kerja.
5. Setiap perubahan penting dicatat dalam riwayat perubahan.

---

## 6. Dokumen terkait

- `06-roadmap-dan-estimasi.pdf` — rencana pengembangan dan risiko
- `08-pertanyaan-konfirmasi.pdf` — pertanyaan, asumsi, dan keputusan terbuka 
