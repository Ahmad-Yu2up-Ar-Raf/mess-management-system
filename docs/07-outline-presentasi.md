# 7. Outline Presentasi untuk Manajemen

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md`, `02-prd.md`, `03-user-flows.md`, `04-erd-proposal.md`, `05-arsitektur-dan-keputusan-teknologi.md`, dan `06-roadmap-pengembangan.md`.

---

## Tujuan Presentasi

Mendorong manajemen PT Four Best Synery menyetujui pengembangan sistem manajemen asrama karyawan dan magang, termasuk keputusan hosting dan integrasi data karyawan.

**Target audiens:** Manajemen perusahaan, tim IT, dan pemangku kepentingan terkait hunian karyawan.

**Waktu perkiraan:** 20–30 menit.

---

## Susunan Slide

| Slide | Judul | Isi inti | Sumber dokumen |
|---|---|---|---|
| 1 | Judul | Nama sistem, PT Four Best Synergy, presenter, tanggal | `01-consep...` |
| 2 | Latar Belakang | Kondisi hunian karyawan saat ini, mengapa sistem diperlukan | `01-consep...` |
| 3 | Masalah yang Dihadapi | Data tersentak, tidak ada riwayat pindah kamar, tidak ada fasilitas/aturan/jadwal tugas kamar | `01-consep...`, `02-prd.md` |
| 4 | Solusi yang Diusukan | Sistem manajemen asrama karyawan dan magang yang lengkap | `01-consep...` |
| 5 | Ruang Lingkup | Apa yang termasuk dan apa yang tidak termasuk | `02-prd.md` |
| 6 | Peran Pengguna | Admin, staf fasilitas, pimpinan kamar, karyawan/magang | `02-prd.md`, `03-user-flows.md` |
| 7 | Fitur Utama | Manajemen mess/kamar/karyawan, riwayat penugasan, fasilitas, aturan, jadwal tugas, pimpinan kamar | `02-prd.md` |
| 8 | Alur Pengguna | Diagram alur untuk setiap peran | `03-user-flows.md` |
| 9 | Desain Data (ERD) | Diagram entitas-relasi: mess, kamar, karyawan, riwayat penugasan, fasilitas, aturan, jadwal tugas, pimpinan kamar | `04-erd-proposal.md` |
| 10 | Arsitektur Saat Ini | Next.js + Supabase + Drizzle, frontend dan backend gabungan | `05-arsitektur...` |
| 11 | Opsi Hosting | Perbandingan cloud, on-premises, dan hybrid (keamanan, keandalan, cadangan, perawatan, biaya, kendali) | `05-arsitektur...` |
| 12 | Integrasi Sistem Karyawan | Potensi sinkronisasi data dari API perusahaan | `05-arsitektur...`, `06-roadmap...` |
| 13 | Roadmap Pengembangan | 5 fasa dari fondasi hingga evaluasi hosting | `06-roadmap...` |
| 14 | Risiko dan Mitigasi | Risiko utama dan cara mengatasi | `06-roadmap...` |
| 15 | Rekomendasi | Pertahankan tumpukan saat ini untuk fase awal, jangan beralih stack tanpa evaluasi | `05-arsitektur...` |
| 16 | Keputusan yang Dibutuhkan | Hosting, stack teknologi, API karyawan, autentikasi, tim pengelola | `05-arsitektur...` |
| 17 | Ukuran Kesuksesan | Indikator keberhasilan sistem | `01-consep...` |
| 18 | Kesempatan dan Langkah Berikutnya | Rencana awal dan timeline | `06-roadmap...` |
| 19 | Q & A | Diskusi dan tanggapan pertanyaan | — |

---

## Catatan Presentasi

- Gunakan bahasa yang sederhana agar dapat dipahami oleh manajemen non-teknis.
- Hindari jargon teknis tanpa penjelasan singkat.
- Tunjukkan diagram ERD dan alur pengguna sebagai bukti bahwa desain telah dipikirkan secara matang.
- Sampaikan secara jelas bahwa opsi hosting dan stack teknologi **belum diputuskan** dan membutuhkan keputusan manajemen.
- Jangan janjikan fitur atau integrasi yang belum dikonfirmasi (misalnya API karyawan perusahaan).

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| 7 dokumen pendukung telah disusun | File ini dan 6 dokumen lain | **Current (verified)** |
| Opsi hosting dan stack belum diputuskan | `docs/TASK.md` | **Needs confirmation** |
| Detail integrasi API karyawan belum diketahui | `docs/TASK.md` | **Needs confirmation** |
