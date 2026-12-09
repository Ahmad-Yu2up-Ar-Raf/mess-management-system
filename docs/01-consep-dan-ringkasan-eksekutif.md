# 1. Konsep dan Ringkasan Eksekutif

Sistem manajemen asrama karyawan dan magang (PKL) bagi PT Four Best Synergy — sederajat dengan perkembangan dari sistem Manajemen Mess (DormFlow) yang ada.

**Tanggal:** 8 Desember 2026  
**Status dokumen:** Usulan dokumentasi dan analisis saja. Tidak ada perubahan kode, database, atau dependensi yang dilakukan.

---

## Latar Belakang

PT Four Best Synergy mengelola hunian karyawan dan karyawan magang (PKL) di beberapa fasilitas perumahan perusahaan (mess dan kamar). Saat ini, pengelolaan asrama dilakukan secara awal melalui aplikasi Manajemen Mess yang tersimpan di repositori `C:\Dev\Web\dormflow-management-system`.

Aplikasi saat ini adalah **titik awal** dan mungkin belum mencakup semua kebutuhan perusahaan, misalnya fasilitas kamar, aturan kamar, jadwal tugas kamar, dan pimpinan kamar (room leader).

## Masalah Perusahaan Saat Ini

- Data hunian karyawan belum tersentralisasi dengan baik di antara mess, kamar, dan pegawai.
- Tidak ada riwayat penugasan kamar (seorang karyawan hanya tercatat di satu kamar saat ini, tanpa riwayat pindah kamar).
- Belum ada pencatatan fasilitas kamar, aturan penggunaan kamar, dan jadwal tanggung jawab kamar.
- Pertimbangan untuk mengganti hosting database cloud (Supabase) dengan hosting lokal/on-premises belum diputusan.
- Data karyawan di masa depan mungkin akan berasal dari API perusahaan, bukan input manual.

## Solusi yang Diusulkan

Mengembangkan aplikasi Manajemen Mess yang ada menjadi **Sistem Manajemen Asrama Karyawan dan Magang (PKL)** yang lebih lengkap untuk PT Four Best Synergy. Sistem ini akan mencakup:

- Manajemen mess dan kamar dengan kapasitas
- Manajemen karyawan dan magang dengan riwayat penugasan kamar
- Fasilitas kamar, aturan kamar, jadwal tugas kamar, dan pimpinan kamar
- Integrasi dengan API karyawan perusahaan (masa depan)
- Opsi hosting database cloud atau lokal/on-premises

## Tujuan

1. Menyediakan satu tempat data terpusat untuk hunian karyawan dan magang.
2. Mempermudah pengawasan kapasitas mess dan kamar oleh admin dan staf fasilitas.
3. Memberikan alat bantu kepada pimpinan kamar (room leader) dalam mengelola tanggung jawab harian.
4. Menyediakan opsi hosting yang sesuai dengan kebutuhan keamanan dan kendali perusahaan.
5. Mempersiapkan integrasi data karyawan dari API perusahaan di masa depan.

## Ruang Lingkup

**Termasuk dalam usulan:**
- Manajemen data mess, kamar, karyawan, dan magang (PKL).
- Riwayat penugasan kamar (assignment history).
- Fasilitas kamar, aturan kamar, jadwal tugas kamar, dan pimpinan kamar.
- Perbandingan opsi hosting (cloud, lokal/on-premises, hybrid).
- Roadmap pengembangan dan outline presentasi untuk manajemen.

**Tidak termasuk (ekslusif):**
- Implementasi kode atau perubahan basis data dalam tahap ini.
- Detail integrasi API karyawan yang spesifik (belum dikonfirmasi).
- Kebijakan kepatuhan atau hukum spesifik perusahaan.

## Manfaat

- Pengawasan hunian yang lebih terstruktur dan transparan.
- Kurangnya risiko overbooking kamar/mess.
- Pimpinan kamar dapat mengelola tugas harian dengan lebih baik.
- Fleksibilitas memilih opsi hosting sesuai risiko dan anggaran perusahaan.
- Data siap untuk integrasi dengan sistem karyawan perusahaan di masa depan.

## Ukuran Kesuksesan

- Semua data hunian karyawan dan magang tersimpan di satu sistem.
- Admin dapat melihat status kapasitas mess dan kamar secara real-time.
- Setiap penugasan kamar memiliki riwayat yang dapat ditelusuri.
- Keputusan hosting didasarkan pada perbandingan risiko dan biaya yang tercatat.
- Presentasi disiapkan untuk disampaikan kepada manajemen perusahaan.

## Asumsi

- Sistem Manajemen Mess saat ini berjalan dengan Next.js, Supabase, dan Drizzle ORM (terverifikasi dari repositori).
- Perusahaan mempertimbangkan hosting database lokal/on-premensi sebagai alternatif cloud.
- Integrasi API karyawan perusahaan akan dipertimbangkan di masa depan.
- Tidak ada kebijakan perusahaan atau detail API yang diimprovisasikan dalam dokumen ini.

## Kesimpulan

Aplikasi Manajemen Mess yang ada memberikan dasar yang baik, tetapi perlu dikembangi untuk mencakup kebutuhan lengkap pengelolaan asrama karyawan dan magang PT Four Best Synergy. Dokumen ini merumuskan konsep, kebutuhan, alur pengguna, desain data, keputusan teknologi, roadmap, dan outline presentasi sebagai dasar pengambilan keputusan manajemen.

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Repositori adalah Next.js 15, Supabase, Drizzle ORM | `package.json`, `drizzle.config.ts` | **Current (verified)** |
| Tabel `profiles`, `mess`, `rooms`, `employes` ada | `src/db/schema.ts` | **Current (verified)** |
| Tidak ada riwayat penugasan kamar (`employes` hanya punya satu `roomId`) | `src/db/schema.ts`, `src/db/relations.ts` | **Current (verified)** |
| Fasilitas kamar, aturan, jadwal tugas, pimpinan kamar belum ada | Audit kode | **Current (verified)** |
| Hosting lokal/on-premensi sedang dipertimbangkan | `docs/TASK.md` | **Needs confirmation** |
| Integrasi API karyawan perusahaan | `docs/TASK.md` | **Needs confirmation** |
