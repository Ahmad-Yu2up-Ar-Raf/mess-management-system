# Design System DormFlow

**Status:** usulan arah desain; belum diimplementasikan.
**Tanggal:** 9 Desember 2026.
**Referensi inspirasi:** struktur dokumentasi dan disiplin token GSK (`C:\Dev\Web\gsk\gsk-web\DESIGN.md`), **bukan** salinan merek, warna, font, atau komponen GSK.

> DormFlow harus terasa seperti alat kerja operasional: tenang, teratur, dan dapat dipercaya. Bukan landing page marketing, bukan dashboard penuh warna, dan bukan tiruan GSK.

---

## 1. Arah Merek

**Nama kerja:** DormFlow — “Hunian teratur, keputusan tenang.”

| Prinsip | Arti dalam UI |
|---|---|
| Tenang | Kanvas hangat, kontras cukup, tanpa warna mencolok di area data |
| Teratur | Grid konsisten, label jelas, hierarki angka dan status |
| Terpercaya | Status dapat ditelusuri, konfirmasi aksi destruktif, audit terlihat |
| Manusiawi | Bahasa sederhana, empty state membantu, bukan menyalahkan |
| Padat tetapi lapang | Tabel rapat untuk operasional, ruang napas di sekitar grup |

**Yang membedakan dari GSK:** GSK memakai kanvas putih dan emerald korporat. DormFlow memakai kanvas kertas hangat, biru-selat gelap, dan aksen terakota; tipografi Plus Jakarta Sans/IBM Plex, bukan Inter/Geist.

---

## 2. Token Warna

Nilai berikut adalah usulan. Implementasi harus memakai variabel, bukan hex tersebar.

### 2.1 Inti

| Token | Nilai | Penggunaan |
|---|---|---|
| `--background` | `#F6F3EC` | Kanvas halaman |
| `--surface` | `#FFFFFF` | Kartu, sheet, tabel |
| `--surface-muted` | `#EFEAE0` | Area nonaktif, header tabel |
| `--foreground` | `#1F2933` | Teks utama |
| `--muted-foreground` | `#667085` | Teks sekunder |
| `--border` | `#E2DCD1` | Garis kartu/tabel/input |
| `--primary` | `#1F4E5F` | Tombol utama, tautan aktif |
| `--primary-hover` | `#163E4C` | Hover tombol utama |
| `--primary-foreground` | `#FFFFFF` | Teks di atas primary |
| `--secondary` | `#E6EFEC` | Tombol sekunder, wash |
| `--secondary-foreground` | `#1F4E5F` | Teks di atas secondary |
| `--accent` | `#C97B3D` | Aksen terakota, penanda penting |
| `--accent-foreground` | `#FFFFFF` | Teks di atas accent |
| `--ring` | `#8FB3C0` | Cincin fokus |
| `--sidebar` | `#14313A` | Sidebar |
| `--sidebar-foreground` | `#E8F0EE` | Teks sidebar |

### 2.2 Status

| Status | Teks | Latar | Border |
|---|---|---|---|
| Sukses/tersedia | `#2F6B4F` | `#E8F3EC` | `#B7D8C4` |
| Peringatan/akan berakhir | `#9A6414` | `#FBF1DC` | `#E8C98A` |
| Bahaya/penuh/rusak | `#A6382D` | `#F9E7E4` | `#E7B4AC` |
| Info/netral | `#2F5F8A` | `#E8F0F7` | `#B7CCE0` |
| Nonaktif | `#667085` | `#EFEAE0` | `#D8D2C7` |

Aturan:

- Status tidak boleh dibedakan hanya dengan warna; sertakan teks/ikon.
- Jangan memakai merah untuk hal yang bukan error.
- Kontras teks minimal 4.5:1 untuk teks normal.

### 2.3 Data viz

Urutan kategorikal: `#1F4E5F`, `#C97B3D`, `#6B8F71`, `#8A6A9E`, `#B08A3E`, `#5C7C99`.

- Gunakan maksimal 6 warna dalam satu grafik.
- Sumbu dan grid memakai `--border`.
- Jangan memakai warna status untuk kategori biasa.

---

## 3. Tipografi

| Peran | Font | Catatan |
|---|---|---|
| Heading | Plus Jakarta Sans | 600/700, tracking negatif tipis |
| Body | IBM Plex Sans | 400/500, line-height 1.55 |
| Angka/mono | IBM Plex Mono | `font-feature-settings: "tnum"` |

Skala:

| Elemen | Ukuran | Berat | Line-height |
|---|---|---|---|
| H1 | 32px | 700 | 1.2 |
| H2 | 24px | 600 | 1.25 |
| H3 | 20px | 600 | 1.3 |
| Body | 14px | 400 | 1.55 |
| Body kecil | 13px | 400 | 1.5 |
| Label tabel | 11px | 600 | 1.2, uppercase, tracking 0.04em |
| Angka metrik | 28px | 600 | 1.1, mono/tnum |

Aturan:

- Jangan memakai teks hitam pekat; gunakan `--foreground`.
- Angka occupancy memakai `tnum` agar tidak bergeser.
- Maksimal dua ukuran heading dalam satu layar.
- Hindari ALL CAPS untuk kalimat panjang.

---

## 4. Spacing, Radius, Bayangan

### 4.1 Spacing

Basis 4px: `2, 4, 8, 12, 16, 24, 32, 48, 64`.

| Konteks | Nilai |
|---|---|
| Padding kartu | 20–24px |
| Gap grid | 16–24px |
| Margin halaman desktop | 32px |
| Margin halaman mobile | 16px |
| Tinggi baris tabel | 48–56px |

### 4.2 Radius

| Token | Nilai | Penggunaan |
|---|---|---|
| `--radius-sm` | 8px | Badge, input kecil |
| `--radius-md` | 12px | Tombol, input |
| `--radius-lg` | 16px | Kartu |
| `--radius-xl` | 24px | Panel besar, sheet |
| `--radius-full` | 9999px | Pill status, avatar |

### 4.3 Bayangan

| Token | Nilai | Penggunaan |
|---|---|---|
| `shadow-card` | `0 1px 2px rgba(31,41,51,0.05)` | Kartu |
| `shadow-popover` | `0 6px 16px rgba(31,41,51,0.10)` | Dropdown/popover |
| `shadow-modal` | `0 24px 48px rgba(31,41,51,0.16)` | Dialog/sheet |

Gunakan border tipis + shadow halus; hindari bayangan besar dan gelap.

---

## 5. Layout

### 5.1 Shell

- Sidebar lebar 264px pada desktop; dapat diciutkan menjadi 72px.
- Header tinggi 64px; berisi breadcrumb, pencarian, notifikasi, profil.
- Konten maksimum 1440px; padding 32px desktop, 16px mobile.
- Grid 12 kolom; gap 24px.
- Mobile: sidebar menjadi drawer; tabel berubah menjadi kartu atau scroll horizontal dengan kolom prioritas.

### 5.2 Breakpoint

| Nama | Lebar | Perilaku |
|---|---|---|
| Mobile | < 640px | Satu kolom; aksi utama sticky |
| Tablet | 640–1023px | Dua kolom; sidebar drawer |
| Desktop | 1024–1439px | Sidebar tetap; grid 12 kolom |
| Wide | ≥ 1440px | Konten terpusat, maksimum 1440px |

---

## 6. Komponen

### 6.1 Tombol

| Varian | Penggunaan |
|---|---|
| Primary | Satu aksi utama per layar |
| Secondary | Aksi pendukung |
| Outline | Aksi netral |
| Ghost | Aksi dalam tabel |
| Destructive | Hapus/arsip; wajib konfirmasi |
| Link | Navigasi teks |

Ukuran: `sm` 32px, `md` 36px, `lg` 40px; target sentuh minimum 44px di mobile.

### 6.2 Form

- Label di atas field, wajib untuk semua input.
- Placeholder bukan pengganti label.
- Pesan error di bawah field, terkait `aria-describedby`.
- Field wajib ditandai “Wajib”, bukan hanya bintang.
- Gunakan input tanggal dengan format yang jelas.
- Untuk pencarian panjang, gunakan combobox dengan debounce.
- Jangan memakai warna saja untuk status validasi.

### 6.3 Tabel

- Header 11px uppercase, sticky.
- Baris 48–56px; klik baris membuka detail.
- Kolom aksi sticky di kanan pada layar sempit.
- Filter di atas tabel; tampilkan filter aktif sebagai chip.
- Pagination menampilkan “1–25 dari 199”.
- Empty state menjelaskan langkah berikutnya.
- Angka memakai `tnum`.
- Jangan mengandalkan warna untuk status; gunakan badge teks.

### 6.4 Kartu metrik

- Satu angka utama, label, dan tren/perbandingan.
- Jangan menampilkan lebih dari 4 kartu metrik dalam satu baris.
- Angka besar tidak boleh mengalahkan konteks; sertakan satuan.

### 6.5 Badge status

- Tersedia: hijau lembut.
- Penuh: merah lembut.
- Akan berakhir: kuning lembut.
- Maintenance: biru/abu.
- Nonaktif: abu.
- Selalu sertakan teks; ikon opsional.

### 6.6 Dialog, sheet, dan konfirmasi

- Dialog untuk keputusan kecil; sheet untuk form panjang di mobile.
- Aksi destruktif memakai konfirmasi yang menyebut nama data.
- Fokus terperangkap di dialog; `Esc` menutup.
- Jangan menutup dialog saat klik di luar untuk form yang belum disimpan tanpa peringatan.

### 6.7 Empty state dan skeleton

- Empty state: judul, penjelasan, satu aksi utama.
- Skeleton meniru layout akhir; jangan berkedip berlebihan.
- Error state: pesan manusiawi + tombol coba lagi.

---

## 7. Layout 2D Interaktif

Tujuan: membantu admin melihat denah unit dan memilih bed.

### 7.1 Prinsip

- Layout adalah **representasi**, bukan sumber kebenaran. Data bed tetap di database.
- Gunakan template yang dapat dipakai ulang per tipe unit.
- Tampilkan legenda status: tersedia, terisi, maintenance, nonaktif.
- Klik bed membuka detail penghuni (sesuai izin).
- Drag-and-drop opsional; klik-untuk-pilih adalah alternatif utama.

### 7.2 Aksesibilitas

- Setiap bed adalah elemen fokus dengan label “Kamar A, bed A-01, tersedia”.
- Navigasi keyboard: Tab antar bed, Enter memilih, Esc membatalkan.
- Jangan hanya mengandalkan posisi/warna.
- Sediakan tampilan daftar sebagai alternatif.
- Mode zoom/pan tidak boleh menjebak fokus.

### 7.3 Performa

- Gunakan SVG ringan, bukan canvas berat, untuk denah sederhana.
- Jangan memuat foto besar di denah.
- Simpan posisi koordinat relatif (0–1) agar responsif.

---

## 8. Drag-and-Drop Penugasan

### 8.1 Alur

1. Admin membuka papan “Belum ditempatkan” dan daftar bed tersedia.
2. Admin menyeret penghuni ke bed, atau memilih “Tempatkan” (alternatif keyboard).
3. Muncul ringkasan konfirmasi: nama, unit, kamar, bed, tanggal mulai.
4. Setelah konfirmasi, UI optimistis berubah; server memvalidasi.
5. Jika gagal, UI kembali dan menampilkan alasan.

### 8.2 Aturan aksesibilitas

- Setiap item dapat dipilih dengan keyboard dan tombol “Pindahkan ke…”.
- Gunakan `aria-grabbed`, `aria-dropeffect` hanya jika diperlukan; utamakan tombol eksplisit.
- Beri pengumuman live region setelah berhasil/gagal.
- Jangan memaksa drag untuk tugas kritis.
- Target drop minimal 44px; tampilkan highlight yang jelas.

### 8.3 Konfirmasi

- Wajib untuk transfer, move-out, dan perubahan yang memengaruhi kapasitas.
- Tampilkan konsekuensi: “Bed lama akan menjadi tersedia.”
- Jangan gunakan dialog konfirmasi untuk setiap klik kecil; hanya aksi berisiko.

---

## 9. Motion

| Konteks | Durasi | Easing |
|---|---|---|
| Hover/fokus | 120–150ms | ease-out |
| Buka/tutup popover | 150–180ms | ease-out |
| Dialog/sheet | 200–240ms | cubic-bezier(0.2, 0.8, 0.2, 1) |
| Perpindahan kartu | 200ms | ease-in-out |

- Hormati `prefers-reduced-motion`.
- Jangan memakai animasi untuk data yang sering berubah.
- Animasi tidak boleh menunda aksi.

---

## 10. Aksesibilitas

Target: **WCAG 2.2 AA**.

- Kontras teks ≥ 4.5:1; teks besar ≥ 3:1.
- Fokus terlihat dengan ring 3px, bukan hanya perubahan warna.
- Semua input memiliki label.
- Error diumumkan ke screen reader.
- Tabel memakai `<table>`, `<th>`, dan `scope`.
- Ikon dekoratif `aria-hidden`; ikon aksi memiliki label.
- Jangan memakai `div` yang dapat diklik tanpa peran/tombol.
- Urutan tab logis.
- Target sentuh minimal 44×44px.
- Sediakan teks alternatif untuk grafik (ringkasan angka).
- Uji dengan keyboard dan screen reader.

---

## 11. Responsif

| Layar | Perubahan |
|---|---|
| Desktop | Sidebar tetap, tabel penuh, filter di atas |
| Tablet | Sidebar drawer, tabel scroll horizontal, kartu 2 kolom |
| Mobile | Satu kolom, aksi utama sticky bawah, detail dalam sheet |
| Cetak | Sembunyikan navigasi; tampilkan tabel bersih |

Prioritas kolom tabel di mobile: nama, unit, status, aksi. Kolom lain dapat dibuka di detail.

---

## 12. Dark Mode

**Usulan:** tunda sampai mode terang stabil. Jika diaktifkan:

- Gunakan token terpisah; jangan membalik warna secara otomatis.
- Pastikan kontras status tetap.
- Simpan preferensi pengguna.
- Uji grafik dan foto.
- Jangan mengklaim dark mode tersedia sebelum ada pengalih dan pengujian.

---

## 13. Nada dan Penulisan

- Gunakan bahasa Indonesia yang sederhana.
- Sapa pengguna dengan “Anda” di UI, bukan “kamu”.
- Hindari istilah teknis tanpa penjelasan.
- Gunakan kalimat aktif: “Pilih unit”, bukan “Unit harus dipilih”.
- Untuk error, jelaskan penyebab dan langkah berikutnya.
- Jangan menyalahkan pengguna.
- Konsisten: “tempat tidur”, bukan bergantian “bed” dan “kasur”.

Contoh:

| Buruk | Baik |
|---|---|
| “Error 409” | “Tempat tidur ini sudah dihuni. Pilih tempat tidur lain.” |
| “Data invalid” | “NIK harus terdiri dari 16 angka.” |
| “No data” | “Belum ada penghuni di unit ini. Tambahkan penghuni untuk memulai.” |

---

## 14. Implementasi

- Gunakan Tailwind CSS v4 dengan variabel CSS.
- Gunakan shadcn/ui sebagai primitif; jangan menyalin seluruh komponen GSK.
- Jangan menulis hex baru di komponen; gunakan token.
- Jangan mengubah primitif global untuk satu layar; buat varian lokal.
- Gunakan `cn()` untuk menggabungkan class.
- Gunakan `tnum` untuk angka.
- Gunakan ikon dari satu set (misalnya lucide) secara konsisten.
- Jangan menambahkan bayangan besar.
- Uji di 360px, 768px, 1024px, 1440px.

---

## 15. Checklist QA Desain

- [ ] Semua warna berasal dari token.
- [ ] Kontras teks lulus.
- [ ] Fokus keyboard terlihat.
- [ ] Form memiliki label dan error.
- [ ] Tabel dapat dibaca di mobile.
- [ ] Status tidak hanya warna.
- [ ] Drag-and-drop memiliki alternatif keyboard.
- [ ] Dialog menangkap fokus dan dapat ditutup.
- [ ] Empty/error/loading state ada.
- [ ] Angka memakai `tnum`.
- [ ] Tidak ada teks placeholder tertinggal.
- [ ] Tidak ada salinan aset/merek GSK.

---

## 16. Tautan Terkait

- Kebutuhan: [`docs/PRD.md`](./PRD.md)
- Alur: [`docs/03-user-flows.md`](./03-user-flows.md)
- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- Roadmap: [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)
- Referensi GSK (read-only): `C:\Dev\Web\gsk\gsk-web\DESIGN.md`
