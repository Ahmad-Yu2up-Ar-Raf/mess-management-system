# Arsitektur dan Keputusan Teknologi — DormFlow

**Status:** dokumen kanonik arsitektur; berisi **kondisi saat ini** dan **usulan**.
**Tanggal:** 9 Desember 2026.
**Ringkasan manajemen:** [`docs/05-arsitektur-dan-keputusan-teknologi.md`](./05-arsitektur-dan-keputusan-teknologi.md).

> **Penting:** tumpukan React/Vite + Laravel + PostgreSQL/Neon + Cloudinary adalah **usulan**, bukan keputusan yang sudah disetujui. Tumpukan saat ini adalah Next.js + Supabase + Drizzle.

---

## 1. Arsitektur Saat Ini (Terverifikasi)

### 1.1 Gambaran

```mermaid
flowchart LR
    U[Pengguna] -->|HTTPS| N[Next.js 15 App Router]
    N --> M[Middleware Supabase<br/>refresh session]
    M --> L[Layout dashboard<br/>getUser + profil]
    L --> P[Server Component / Page]
    P --> Q[Query + unstable_cache]
    P --> A[Server Action]
    Q --> D[Drizzle ORM<br/>role postgres]
    A --> D
    D --> S[(Supabase PostgreSQL 15.8)]
    N --> AU[Supabase Auth]
    AU --> S
    P --> R[React Server Components]
    R --> B[Browser]
    B --> C[Client Components<br/>TanStack Table, Recharts, dnd-kit]
```

### 1.2 Komponen

| Lapisan | Teknologi | Catatan |
|---|---|---|
| Framework | Next.js `15.5.29` App Router | Server Components + Server Actions |
| UI | React `19.3.1`, Tailwind `4.3.5`, Radix/shadcn | Komponen klien untuk tabel/grafik |
| Bahasa | TypeScript `5` | Strictness mengikuti `tsconfig` |
| Database | Supabase PostgreSQL `15.8` | Koneksi langsung via `DATABASE_URL` |
| ORM | Drizzle `0.45.4` + `postgres` `3.4.5` | Singleton, `max: 1`, `prepare: false` |
| Auth | Supabase Auth | `profiles.id = auth.users.id` |
| Cache | `unstable_cache`, `revalidateTag` | Revalidasi 1–60 detik pada query tertentu |
| Tabel/grafik | TanStack Table `8.21.3`, Recharts `3.11.3` | Filter URL dengan `nuqs` |
| Ekspor | ExcelJS `4.4.0`, file-saver | Dibuat di klien |
| Drag-and-drop | dnd-kit | Belum dipakai untuk assignment |
| Validasi | Zod `4.6.7` | Schema form dan search params |

### 1.3 Alur request

1. Middleware mencocokkan hampir semua rute dan memanggil `supabase.auth.getUser()` untuk memperbarui sesi.
2. Layout dashboard memanggil `getUser()` lagi dan `getProfiles()`; jika nama profil kosong, redirect ke `/getting_started`.
3. Halaman memanggil `getUser()` lagi dan menjalankan query.
4. Query memakai `unstable_cache` dengan tag; action memanggil `revalidateTag`.
5. Server Action memvalidasi input dengan Zod, lalu menulis ke database melalui Drizzle.
6. Tidak ada REST API publik; tidak ada realtime subscription.

### 1.4 Kelemahan terverifikasi

- **Auth berulang:** `getUser()` dipanggil di middleware, layout, dan halaman; setiap panggilan adalah round-trip jaringan.
- **Otorisasi bergantung kode:** Drizzle memakai role `postgres`, sehingga RLS tidak berlaku. Beberapa action lama tidak membatasi `user_id`; sebagian sudah diperbaiki, sebagian masih perlu audit.
- **Cache tidak konsisten:** beberapa `revalidateTag` memakai key, bukan tag; TTL daftar sangat pendek.
- **Tidak ada API contract:** Server Action sulit dipakai ulang oleh aplikasi lain.
- **Tidak ada test otomatis** untuk alur kritis.
- **Migrasi drift:** `0000`/`0001` tidak cocok dengan live.
- **Klaim real-time tidak benar:** pembaruan bergantung pada navigasi/revalidasi.

---

## 2. Arsitektur Usulan

### 2.1 Gambaran target

```mermaid
flowchart TB
    subgraph Browser
        SPA[React + Vite + TypeScript]
        UI[Tailwind + shadcn]
        R[React Router]
        Z[Zustand<br/>UI/session state]
        TQ[TanStack Query<br/>server state]
        TF[TanStack Form + Zod]
        KY[Ky HTTP client]
        SPA --> UI
        SPA --> R
        SPA --> Z
        SPA --> TQ
        SPA --> TF
        TQ --> KY
    end

    KY -->|HTTPS JSON| API[Laravel API<br/>/api/v1]
    API --> AUTH[Sanctum / session]
    API --> POL[Policy + scope]
    API --> JOB[Queue worker<br/>import, export, notifikasi]
    API --> DB[(PostgreSQL<br/>Neon / on-prem)]
    API --> CL[Cloudinary]
    API --> WA[Penyedia WhatsApp<br/>opsional]
    JOB --> DB
    JOB --> CL
    JOB --> WA
    API --> OBS[Log + metrics]
```

### 2.2 Komponen usulan

| Lapisan | Usulan | Status |
|---|---|---|
| Frontend | React + Vite + TypeScript | Usulan |
| UI | Tailwind CSS + shadcn/ui | Usulan |
| Routing | React Router | Usulan |
| Server state | TanStack Query | Usulan |
| UI state | Zustand | Usulan |
| Form | TanStack Form + Zod | Usulan |
| HTTP | Ky | Usulan |
| Backend | Laravel API (PHP) | Usulan |
| Auth | Laravel Sanctum (SPA cookie / token) | Usulan |
| Database | PostgreSQL via Neon atau on-premises | Usulan |
| Media | Cloudinary | Usulan |
| Queue | Laravel queue (database/Redis) | Usulan |
| Scheduler | Laravel scheduler untuk expiry dan orphan sweep | Usulan |
| Observability | Structured log, request ID, error tracker | Usulan |

**Perlu konfirmasi:** apakah perusahaan benar-benar ingin memisahkan frontend/backend, atau mempertahankan Next.js dan memperbaiki model domainnya lebih dulu. Keduanya valid; keputusan harus berdasarkan tim, biaya, dan kebutuhan integrasi.

---

## 3. Autentikasi dan Otorisasi

### 3.1 Kondisi saat ini

- Supabase Auth menangani login, sesi, dan refresh token.
- `profiles.id` = `auth.users.id`.
- Otorisasi data berdasarkan `user_id` di setiap tabel; tidak ada peran aplikasi.
- RLS aktif tetapi dilewati koneksi Drizzle.

### 3.2 Usulan

| Aspek | Usulan |
|---|---|
| Identitas | Akun login terpisah dari data karyawan; `app_users.id` dapat berupa UUID |
| Login | Email/password + MFA untuk admin (opsional) |
| Sesi | Sanctum SPA cookie (same-site) atau bearer token untuk integrasi/mobile |
| Peran | RBAC: role + scope tower/unit |
| Policy | Setiap endpoint memeriksa izin dan scope; default deny |
| RLS | Aktifkan dengan role aplikasi non-superuser sebagai lapisan kedua |
| Audit | Catat login admin, perubahan peran, dan akses sensitif |
| Integrasi | Service account dengan ability terbatas; tidak boleh mengubah assignment |

**Perlu konfirmasi:** apakah SSO perusahaan (Google/Microsoft) diperlukan, apakah MFA wajib untuk admin, dan siapa yang mengelola akun.

### 3.3 Aturan otorisasi

1. Setiap request memiliki identitas dan scope.
2. Super Admin dapat mengakses semua, tetapi aksi destruktif memerlukan konfirmasi.
3. Admin Area hanya tower yang ditetapkan.
4. Admin Unit hanya unit yang ditetapkan.
5. Penghuni hanya data dirinya; tidak ada akses ke data penghuni lain.
6. Integrasi hanya endpoint karyawan; tidak dapat membaca assignment atau peran.
7. 401 untuk tidak terautentikasi; 403 untuk tidak berwenang; jangan membocorkan keberadaan data.

---

## 4. State, Validasi, dan Error

### 4.1 Kepemilikan state

| Jenis state | Tempat | Contoh |
|---|---|---|
| Server state | TanStack Query | Daftar unit, penghuni, occupancy |
| UI state | Zustand / local state | Sidebar, filter sementara, dialog |
| URL state | React Router search params | Halaman, filter, sorting |
| Form state | TanStack Form | Input, error, dirty state |
| Session | HttpOnly cookie atau token store | Login, peran |
| Drag state | Local state / dnd-kit | Item yang diangkat, target |

**Aturan:** jangan menyimpan server data di Zustand. Query key harus konsisten dan di-invalidate setelah mutasi.

### 4.2 Validasi

| Lapisan | Alat | Aturan |
|---|---|---|
| Form | Zod + TanStack Form | Pesan bahasa Indonesia, validasi langsung |
| API | Laravel Form Request | Aturan sama; tidak percaya klien |
| Database | Constraint, FK, unique, check | Lapisan terakhir |
| Import | Validator baris | Kumpulkan semua error, bukan berhenti di baris pertama |

**Prinsip:** schema frontend dan backend harus mencerminkan kontrak yang sama. Jika memungkinkan, hasilkan tipe dari OpenAPI agar tidak drift.

### 4.3 Format error

```json
{
  "error": {
    "code": "BED_OCCUPIED",
    "message": "Tempat tidur ini sudah dihuni.",
    "details": [
      { "field": "bed_id", "message": "Pilih bed lain." }
    ],
    "request_id": "req_01J..."
  }
}
```

Kode error utama:

| Kode | HTTP | Arti |
|---|---|---|
| `UNAUTHENTICATED` | 401 | Belum login |
| `FORBIDDEN` | 403 | Tidak berwenang |
| `NOT_FOUND` | 404 | Data tidak ditemukan |
| `VALIDATION_ERROR` | 422 | Input tidak valid |
| `BED_OCCUPIED` | 409 | Bed sudah terisi |
| `ASSIGNMENT_CONFLICT` | 409 | Penghuni sudah punya assignment aktif |
| `CAPACITY_EXCEEDED` | 409 | Kapasitas terlampaui |
| `LEASE_EXPIRED` | 409 | Sewa unit berakhir |
| `IMPORT_HAS_ERRORS` | 422 | Impor tidak dapat di-commit |
| `IDEMPOTENCY_CONFLICT` | 409 | Kunci idempotensi dipakai dengan payload berbeda |
| `RATE_LIMITED` | 429 | Terlalu banyak permintaan |
| `INTERNAL_ERROR` | 500 | Kesalahan tak terduga |

**Usulan:** setiap response menyertakan `request_id`; log server menyimpan detail teknis, UI hanya menampilkan pesan yang dapat ditindaklanjuti.

### 4.4 Optimistic update dan rollback

- Drag-and-drop boleh menampilkan perubahan secara optimistis.
- Sebelum commit, tampilkan ringkasan konfirmasi (“Pindahkan Budi dari Unit 505-A01 ke Unit 507-B02?”).
- Jika server menolak, kembalikan UI ke keadaan sebelumnya dan tampilkan alasan.
- Jangan melakukan optimistic update untuk operasi yang mengubah uang, peran, atau penghapusan permanen.

---

## 5. API Client dan Cache

### 5.1 Ky

- Instance tunggal dengan `prefixUrl` dari environment.
- Menyisipkan token/credentials.
- Menangani 401 (hapus sesi, arahkan ke login) dan 403 (tampilkan pesan).
- Menambahkan `Accept-Language: id-ID`.
- Menambahkan `X-Request-Id` dari klien untuk korelasi (opsional).
- Retry hanya untuk GET idempoten dan error jaringan; jangan retry POST assignment tanpa idempotency key.

### 5.2 TanStack Query

| Data | staleTime | Catatan |
|---|---|---|
| Daftar tower/unit | 5 menit | Jarang berubah |
| Occupancy | 30 detik | Perlu cukup segar |
| Assignment aktif | 30 detik | Invalidasi setelah mutasi |
| Maintenance | 1 menit | — |
| Audit log | 5 menit | Read-only |

- Query key menyertakan scope dan filter.
- Mutasi meng-invalidate key terkait, bukan seluruh cache.
- Gunakan `placeholderData` untuk pagination agar tabel tidak berkedip.
- Jangan menyimpan PII di localStorage.

---

## 6. Integrasi API Karyawan

### 6.1 Prinsip

- **Read-only dari perusahaan ke DormFlow** untuk data master karyawan.
- DormFlow tidak menulis balik ke sistem HR.
- Sinkronisasi tidak pernah membuat assignment atau mengubah peran.
- Konflik tidak ditimpa diam-diam; masuk ke antrean review.
- Setiap sinkronisasi memiliki run log dan idempotency.

### 6.2 Pola

```mermaid
sequenceDiagram
    participant HR as API Karyawan
    participant API as DormFlow API
    participant DB as Database
    participant ADM as Admin

    API->>HR: GET /employees?updated_since=...
    HR-->>API: daftar karyawan
    API->>DB: upsert berdasarkan external_id
    alt konflik field
        API->>DB: simpan integration_conflict
    end
    API->>DB: simpan sync_run
    ADM->>API: GET /integrations/conflicts
    ADM->>API: POST /integrations/conflicts/{id}/resolve
```

### 6.3 Kontrak yang perlu dikonfirmasi

- Base URL, autentikasi (API key/OAuth/mTLS), dan rate limit.
- Field yang tersedia: ID, nama, NIK, email, telepon, status, tipe kerja, tanggal masuk/keluar.
- Apakah API mendukung incremental sync (`updated_since`) atau webhook.
- Apakah data karyawan boleh disimpan di DormFlow dan berapa lama.
- Siapa yang menjadi pemilik data jika terjadi perbedaan.

---

## 7. Migrasi dan Rilis

### 7.1 Dari aplikasi saat ini

**Rekomendasi bertahap (strangler):**

1. **Stabilkan** aplikasi saat ini: perbaiki otorisasi, baseline migrasi, indeks, dan test alur kritis.
2. **Desain kontrak** API dan model data baru tanpa mengubah UI.
3. **Bangun** API + SPA baru secara paralel; gunakan feature flag.
4. **Dual-run** data lama dan baru dengan view kompatibilitas.
5. **Cutover** per modul (master data → assignment → maintenance → integrasi).
6. **Hapus** struktur lama setelah periode stabil dan backup.

**Alternatif:** mempertahankan Next.js dan menambahkan modul domain baru di dalamnya. Ini lebih cepat dan lebih murah, tetapi tidak memberi pemisahan frontend/backend yang diinginkan. Keputusan ada di manajemen/tim.

### 7.2 Aturan migrasi

- Baseline dari skema live, bukan replay `0000`/`0001`.
- Expand → backfill → verify → contract.
- Setiap migrasi idempotent dan memiliki rollback/forward-fix.
- Backup sebelum migrasi.
- Uji di staging dengan salinan data.
- Jangan menjalankan migrasi destruktif tanpa persetujuan.

### 7.3 Rilis

- Versioning API (`/api/v1`).
- Feature flag untuk modul baru.
- Smoke test setelah deploy.
- Rollback aplikasi tanpa rollback data jika memungkinkan.
- Catat waktu deploy dan perubahan skema.

---

## 8. Backup, Observability, dan Keamanan

### 8.1 Backup

- Backup harian + WAL/PITR bila tersedia.
- Simpan di lokasi terpisah.
- Uji restore berkala.
- Target RPO/RTO **perlu konfirmasi**.
- Backup sebelum migrasi besar.

### 8.2 Observability

| Aspek | Usulan |
|---|---|
| Log | Structured JSON; jangan log PII atau token |
| Request ID | Dikembalikan di response dan log |
| Error tracking | Sensor/Sentry atau setara (usulan) |
| Metrics | Latency, error rate, queue depth, occupancy query time |
| Alert | Backup gagal, queue macet, error rate naik |

### 8.3 Keamanan

- TLS wajib.
- Secret di environment/secret manager, bukan repository.
- Least privilege database.
- Rate limit login dan endpoint mahal.
- CSRF untuk cookie-based auth.
- CORS whitelist.
- Validasi upload (MIME, ukuran, ekstensi) dan pemindaian bila perlu.
- Sanitasi HTML pada aturan/deskripsi.
- Audit log untuk aksi kritis.
- Rotasi kredensial yang pernah terekspos (tanpa menuliskan nilainya).
- Uji akses lintas tenant sebelum go-live.

---

## 9. Perbandingan Hosting

| Kriteria | Cloud (Supabase/Neon) | On-premises | Hybrid |
|---|---|---|---|
| Keamanan data | Tergantung vendor dan konfigurasi | Kendali penuh, tanggung jawab penuh | Data sensitif lokal |
| Ketersediaan | SLA vendor; butuh internet | Tergantung listrik/jaringan/hardware | Bisa redundan |
| Backup | Fitur vendor; perlu verifikasi | Harus dibangun sendiri | Campuran |
| Perawatan | Rendah | Tinggi | Sedang |
| Skalabilitas | Elastis | Terbatas pada hardware | Fleksibel |
| Biaya | Operasional berlangganan | Investasi awal + operasional | Campuran |
| Kepatuhan | Perlu evaluasi vendor | Lebih mudah dikendalikan | Perlu pemetaan data |
| Kecepatan implementasi | Cepat | Lambat | Sedang |
| Ketergantungan internet | Tinggi | Rendah untuk jaringan lokal | Sedang |
| Kendali | Terbatas | Penuh | Sebagian |

**Kriteria keputusan yang disarankan:**

1. Apakah data penghuni boleh berada di cloud?
2. Apakah perusahaan memiliki tim IT untuk server, backup, dan keamanan?
3. Berapa target RPO/RTO?
4. Apakah ada kebutuhan akses dari luar jaringan?
5. Apakah anggaran lebih cocok operasional atau kapital?
6. Apakah vendor cloud memenuhi kebijakan perusahaan?

**Belum ada keputusan.** Dokumen ini tidak mengarang harga atau SLA.

---

## 10. ADR Ringkas

| ID | Keputusan | Status | Catatan |
|---|---|---|---|
| ADR-01 | Memisahkan tower/unit/bedroom/bed | Usulan | Wajib untuk kapasitas dan riwayat |
| ADR-02 | Assignment historis, bukan `current_room` saja | Usulan | Menjawab audit dan sengketa |
| ADR-03 | Kapasitas diturunkan dari bed | Usulan | Mencegah overbooking |
| ADR-04 | RBAC + scope | Usulan | Perlu keputusan peran |
| ADR-05 | RLS sebagai lapisan kedua | Usulan | Role DB non-superuser |
| ADR-06 | Cloudinary untuk media | Usulan | Perlu klasifikasi data |
| ADR-07 | Integrasi read-only | Usulan | Perlu API HR |
| ADR-08 | React/Vite + Laravel | Usulan | Belum disetujui |
| ADR-09 | Cloud/on-prem/hybrid | Perlu konfirmasi | Belum diputuskan |
| ADR-10 | Baseline migrasi baru | Usulan | Jangan replay migrasi lama |

---

## 11. Pertanyaan Keputusan

1. Apakah perusahaan memilih cloud, on-premises, atau hybrid?
2. Apakah tumpukan React/Vite + Laravel disetujui, atau Next.js dipertahankan?
3. Siapa yang mengelola infrastruktur dan backup?
4. Apakah SSO/MFA diperlukan?
5. Apakah API karyawan tersedia dan siapa pemiliknya?
6. Apakah data penghuni boleh diproses vendor Cloudinary/WhatsApp?
7. Berapa target RPO/RTO dan retensi audit?
8. Apakah aplikasi perlu diakses dari luar jaringan perusahaan?

---

## 12. Tautan Terkait

- Kebutuhan: [`docs/PRD.md`](./PRD.md)
- Data: [`docs/DATABASE.md`](./DATABASE.md)
- API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Media: [`docs/MEDIA_CLOUDINARY.md`](./MEDIA_CLOUDINARY.md)
- Roadmap: [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)
- Ringkasan: [`docs/05-arsitektur-dan-keputusan-teknologi.md`](./05-arsitektur-dan-keputusan-teknologi.md)
