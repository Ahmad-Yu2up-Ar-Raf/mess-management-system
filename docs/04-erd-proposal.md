# 4. Desain ERD (Entity Relationship Diagram) — Usulan

Sistem Manajemen Asrama Karyawan dan Magang (PKL) — PT Four Best Synergy.  
Usulan dokumen dan analisis saja. Tidak ada perubahan kode, database, atau dependensi.

**Hubungan dengan dokumen lain:** melihat ke `01-consep-dan-ringkasan-eksekutif.md`, `02-prd.md`, dan `03-user-flows.md`.

---

## Convensi Status

- **Current (verified):** Entitas dan relasi yang sudah ada di skema Drizzle saat ini (`src/db/schema.ts`).
- **Proposed:** Entitas dan relasi baru yang diusulkan.
- **Needs confirmation:** Detail yang perlu disetujui oleh pemangku kepentingan.

Diagram di bawah menggunakan Mermaid (`erDiagram`).

---

## 1. Diagram ERD

```mermaid
erDiagram
    %% ============================
    %% Entitas yang ada (Current)
    %% ============================
    PROFILES {
        uuid id PK
        text username
        text email UK
        text avatar_url
        timestamp created_at
        text bussines_do
        text role
        text bussines_name
        text bussines_location
        text name
    }

    MESS {
        bigint id PK
        uuid user_id FK
        text name UK
        text location
        bigint capacity_room
        text type
        text deskripcion
        timestamp created_at
        text status
        text status_capacity
        bigint capacity_employe
    }

    ROOMS {
        bigint id PK
        uuid user_id FK
        bigint mees_id FK
        text name UK
        bigint capacity
        text deskripcion
        timestamp created_at
        text status
        text status_capacity
        text type
    }

    EMPLOYES {
        bigint id PK
        uuid user_id FK
        text name UK
        date birth
        text phone
        bigint nik
        text address
        text email
        timestamp created_at
        text gender
        text role
        text status
        bigint room_id FK
    }

    %% ============================
    %% Entitas baru (Proposed)
    %% ============================
    ROOM_ASSIGNMENT_HISTORY {
        bigint id PK
        bigint employe_id FK
        bigint room_id FK
        uuid assigned_by FK
        timestamp started_at
        timestamp ended_at
        text reason
    }

    ROOM_FACILITIES {
        bigint id PK
        bigint room_id FK
        text name
        text status
    }

    ROOM_RULES {
        bigint id PK
        bigint room_id FK
        text rule_text
        boolean is_active
    }

    ROOM_DUTY_SCHEDULES {
        bigint id PK
        bigint room_id FK
        bigint room_leader_id FK
        date duty_date
        text duty_type
        text description
        text status
    }

    ROOM_LEADERS {
        bigint id PK
        bigint room_id FK
        uuid profile_id FK
        timestamp appointed_at
        timestamp ended_at
    }

    %% ============================
    %% Relasi
    %% ============================
    PROFILES ||--o{ MESS : owns
    PROFILES ||--o{ ROOMS : owns
    PROFILES ||--o{ EMPLOYES : owns
    PROFILES ||--o{ ROOM_ASSIGNMENT_HISTORY : assigns
    PROFILES ||--o{ ROOM_LEADERS : appointed_as

    MESS ||--o{ ROOMS : contains
    MESS ||--o{ EMPLOYES : employs

    ROOMS ||--o{ EMPLOYES : houses_current
    ROOMS ||--o{ ROOM_ASSIGNMENT_HISTORY : history_of
    ROOMS ||--o{ ROOM_FACILITIES : has
    ROOMS ||--o{ ROOM_RULES : governed_by
    ROOMS ||--o{ ROOM_DUTY_SCHEDULES : schedules
    ROOMS ||--o{ ROOM_LEADERS : led_by

    EMPLOYES ||--o{ ROOM_ASSIGNMENT_HISTORY : assigned_in
    EMPLOYES ||--o{ ROOM_DUTY_SCHEDULES : performs_duty
```

---

## 2. Penjelasan Entitas dan Relasi

### Entitas yang ada (Current — terverifikasi dari `src/db/schema.ts`)

| Entitas | Keterangan |
|---|---|
| `PROFILES` | Data pengguna (terkait `auth.users` Supabase). Satu pemilik dapat memiliki banyak mess, kamar, dan karyawan. |
| `MESS` | Gedung/blok asrama. Milik satu pengguna (`user_id`). Memiliki banyak kamar. |
| `ROOMS` | Kamar dalam sebuah mess (`mees_id` merujuk ke `mess`). Memiliki satu pemilik. |
| `EMPLOYES` | Data karyawan/magang. Punya satu `room_id` (kamar saat ini saja — **tidak ada riwayat**). |

### Entitas baru (Proposed)

| Entitas | Keterangan |
|---|---|
| `ROOM_ASSIGNMENT_HISTORY` | Riwayat penugasan kamar per karyawan (tanggal mulai, selesai, dan alasan pindah). Mengatasi keterbatasan saat ini yang hanya menyimpan satu kamar. |
| `ROOM_FACILITIES` | Fasilitas yang tersedia di setiap kamar (kasur, lemari, AC, Wi-Fi, dapur bersama) beserta statusnya. |
| `ROOM_RULES` | Aturan hunian setiap kamar (jam kembali, larangan merokok, kebersihan) dengan status aktif/tidak. |
| `ROOM_DUTY_SCHEDULES` | Jadwal tugas kebersihan/penyehatan kamar per tanggal atau tipe tugas, ditangani oleh pimpinan kamar. |
| `ROOM_LEADERS` | Pimpinan kamar yang ditetapkan per kamar, dengan masa jabatan (mulai dan selesai). |

### Relasi kunci

- `PROFILES` **satu-ke-banyak** ke `MESS`, `ROOMS`, `EMPLOYES`, `ROOM_ASSIGNMENT_HISTORY`, dan `ROOM_LEADERS`.
- `MESS` **satu-ke-banyak** ke `ROOMS` dan `EMPLOYES`.
- `ROOMS` **satu-ke-banyak** ke `EMPLOYES` (penempatan saat ini), `ROOM_ASSIGNMENT_HISTORY` (riwayat), `ROOM_FACILITIES`, `ROOM_RULES`, `ROOM_DUTY_SCHEDULES`, dan `ROOM_LEADERS`.
- `EMPLOYES` **satu-ke-banyak** ke `ROOM_ASSIGNMENT_HISTORY` (satu karyawan bisa banyak riwayat pindah kamar seiring waktu).
- `ROOMS` dan `ROOM_LEADERS` berelasi satu-ke-banyak dengan `ROOM_DUTY_SCHEDULES`.

---

## 3. Asumsi Desain

1. **Satu karyawan = satu kamar pada satu waktu.** Entitas `ROOM_ASSIGNMENT_HISTORY` mencatat riwayat, sedangkan `EMPLOYES.room_id` tetap menyimpan kamar saat ini untuk kemudahan akses.
2. **Pimpinan kamar (room leader)** diwakili oleh entitas `PROFILES` (pengguna yang terautentikasi), dengan masa jabatan di `ROOM_LEADERS`. Jika perusahaan ingin memisahkan data karyawan dari data pengguna, entitas ini perlu disesuaikan (**Needs confirmation**).
3. **Fasilitas dan aturan kamar** ditetapkan per kamar, bukan per mess. Jika fasilitas berlaku untuk semua kamar dalam satu mess, struktur perlu disesuaikan (**Needs confirmation**).
4. **Jadwal tugas kamar** disimpan per tanggal (`duty_date`) atau per tipe tugas. Frekuensi (harian/mingguan) belum ditentukan (**Needs confirmation**).
5. Semua entitas baru menggunakan `bigint` untuk PK agar konsisten dengan entitas yang ada, dan `uuid` untuk referensi ke `PROFILES` (`auth.users`).

---

## 4. Pertanyaan Terbuka (Butuh Konfirmasi)

1. Apakah riwayat penugasan kamar perlu dicatat sejak data lama, atau hanya mulai dari peluncuran sistem baru?
2. Siapa yang berwenang menetukan pimpinan kamar — admin atau pimpinan mess?
3. Apakah fasilitas kamar berlaku per kamar atau per mess?
4. Apakah jadwal tugas kamar harian, mingguan, atau campuran?
5. Apakah data karyawan dari API perusahaan akan dimasukkan ke `EMPLOYES` atau dipisahkan ke entitas terpisah?

---

## Catatan Verifikasi

| Pernyataan | Sumber | Status |
|---|---|---|
| Skema saat ini: `profiles`, `mess`, `rooms`, `employes` | `src/db/schema.ts` | **Current (verified)** |
| `employes` hanya punya satu `room_id`, tanpa riwayat | `src/db/schema.ts`, `src/db/relations.ts` | **Current (verified)** |
| Relasi FK: `rooms.mees_id → mess.id`, `employes.room_id → rooms.id`, `* .user_id → profiles.id` | `src/db/schema.ts`, `src/db/relations.ts` | **Current (verified)** |
| Entitas baru: riwayat penugasan, fasilitas, aturan, jadwal tugas, pimpinan kamar | Usulan | **Proposed** |
| Detail integrasi API karyawan, frekuensi jadwal tugas, pene­tukan pimpinan kamar | `docs/TASK.md` | **Needs confirmation** |
