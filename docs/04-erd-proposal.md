# 4. ERD Usulan

**PT Four Best Synergy — Sistem Manajemen Asrama Karyawan dan Magang (PKL)**
**Tanggal:** 9 Desember 2026
**Status:** ringkasan model data. Skema lengkap, constraint, indeks, dan rencana migrasi ada di [`docs/DATABASE.md`](./DATABASE.md).

> **Label:** **Kondisi saat ini (terverifikasi)** · **Usulan** · **Perlu konfirmasi**
>
> Diagram ini adalah **ERD konseptual** untuk manajemen, bukan skema final. Tabel pendukung seperti media, impor, integrasi, notifikasi, dan audit detail dijelaskan di dokumen kanonik.

---

## 1. ERD Konseptual

```mermaid
erDiagram
    APP_USERS {
        uuid id PK
        text email UK
        text full_name
        text status
    }
    TOWERS {
        bigint id PK
        text code
        text name
        text address
        text status
    }
    UNITS {
        bigint id PK
        bigint tower_id FK
        text code
        text unit_number
        integer floor
        text status
        text gender_policy
    }
    LEASES {
        bigint id PK
        bigint unit_id FK
        text lease_number
        date start_date
        date end_date
        text status
    }
    BEDROOMS {
        bigint id PK
        bigint unit_id FK
        text code
        text name
        integer max_occupants
        text status
    }
    BEDS {
        bigint id PK
        bigint bedroom_id FK
        text code
        text bunk_position
        text status
    }
    EMPLOYEES {
        bigint id PK
        text external_id
        text full_name
        text nik
        text email
        text phone
        text gender
        text employment_type
        text status
        date joined_at
        date ended_at
    }
    ASSIGNMENTS {
        bigint id PK
        bigint employee_id FK
        bigint bed_id FK
        uuid assigned_by FK
        date started_at
        date planned_end_at
        date ended_at
        text end_reason
        text status
    }
    AUDIT_LOGS {
        bigint id PK
        uuid actor_id FK
        text entity_type
        bigint entity_id
        text action
        timestamptz created_at
    }

    APP_USERS ||--o{ AUDIT_LOGS : acts
    APP_USERS ||--o{ ASSIGNMENTS : assigns
    TOWERS ||--o{ UNITS : contains
    UNITS ||--o{ LEASES : leased_by
    UNITS ||--o{ BEDROOMS : contains
    BEDROOMS ||--o{ BEDS : contains
    BEDS ||--o{ ASSIGNMENTS : assigned_to
    EMPLOYEES ||--o{ ASSIGNMENTS : receives
```

---

## 2. Pemetaan dari Model Saat Ini

| Model saat ini (terverifikasi) | Peran sebenarnya | Model usulan |
|---|---|---|
| `mess` | Pengelompokan setingkat tower/gedung | `towers` |
| `rooms` | Unit apartment yang disewa | `units` |
| `rooms.capacity` | Jumlah penghuni yang diizinkan | Diturunkan dari jumlah `beds` aktif |
| `employes.roomId` | Unit tempat karyawan saat ini | `assignments` dengan riwayat |
| `profiles` | Akun login dan pemilik data | `app_users` + `roles` + scope |
| `employes` | Data karyawan/magang | `employees` |
| — | Kamar tidur | `bedrooms` |
| — | Tempat tidur | `beds` |

**Kondisi saat ini (terverifikasi):** tidak ada tabel `bedrooms`, `beds`, atau riwayat assignment. `employes.roomId` memakai `ON DELETE SET NULL`, sehingga informasi unit hilang jika room dihapus.

---

## 3. Aturan Riwayat dan Kapasitas

### 3.1 Assignment

- Satu penghuni hanya boleh memiliki **satu assignment aktif**.
- Satu bed hanya boleh memiliki **satu assignment aktif**.
- Assignment aktif = `status = 'active'` dan `ended_at IS NULL`.
- Transfer menutup assignment lama dan membuat assignment baru dalam satu transaksi.
- Move-out menutup assignment; data tidak dihapus.
- Assignment yang melewati `planned_end_at` masuk daftar perlu tindakan; tidak otomatis diakhiri.

### 3.2 Kapasitas

- Kapasitas unit = jumlah bed aktif di seluruh kamar tidur.
- Kapasitas kamar tidur = jumlah bed aktif di kamar tersebut.
- Occupancy = jumlah assignment aktif.
- Status `full`/`available` sebaiknya diturunkan dari view, bukan disimpan sebagai sumber kebenaran.
- Kapasitas tidak boleh dikurangi di bawah jumlah penghuni aktif tanpa rencana relokasi.

### 3.3 Constraint pengaman

```sql
-- Usulan, bukan migrasi final
CREATE UNIQUE INDEX uq_active_assignment_per_employee
  ON assignments (employee_id)
  WHERE status = 'active' AND ended_at IS NULL;

CREATE UNIQUE INDEX uq_active_assignment_per_bed
  ON assignments (bed_id)
  WHERE status = 'active' AND ended_at IS NULL;
```

Partial unique index adalah pengaman terakhir. Aplikasi tetap harus mengunci baris dan mengembalikan `409 Conflict` dengan pesan yang jelas.

---

## 4. Asumsi dan Pertanyaan

**Asumsi yang perlu dikonfirmasi:**

1. Satu unit umumnya memiliki maksimal dua kamar tidur.
2. Satu kamar tidur maksimal empat penghuni.
3. Tempat tidur dapat bertingkat.
4. Semua unit berada di dalam tower.
5. Satu unit disewa perusahaan untuk periode tertentu.

**Pertanyaan terbuka:**

1. Apakah “mess” selalu berarti unit, atau kadang gedung?
2. Bagaimana denah kamar tidur dan bed per unit?
3. Apakah data lama direkonstruksi atau riwayat dimulai saat go-live?
4. Apakah `employes.roomId` yang kosong berarti belum ditempatkan atau data hilang?
5. Apakah ada unit yang disewa tetapi belum dipakai?
6. Apakah ada penghuni yang menempati unit tanpa assignment resmi?
7. Apakah fasilitas berlaku per unit atau per kamar tidur?

---

## 5. Migrasi

**Prinsip:** jangan memutar ulang migrasi `0000`/`0001`; buat baseline dari skema live, lalu **expand → backfill → contract**.

| Tahap | Isi |
|---|---|
| 0. Baseline | Dump skema live; buat baseline baru; tandai migrasi lama sebagai historis |
| 1. Struktur | Buat tabel baru dan kolom pemetaan `legacy_*`; siapkan view kompatibilitas |
| 2. Backfill | `mess` → `towers`, `rooms` → `units`, `employes` → `employees`; buat bedroom/bed dari denah yang dikonfirmasi |
| 3. Verifikasi | Setiap karyawan punya satu assignment aktif atau status `needs_review` |
| 4. Cutover | Aplikasi baru menulis ke tabel baru; aplikasi lama read-only; arsipkan skema lama |

Detail dan peringatan ada di [`docs/DATABASE.md`](./DATABASE.md).

---

## 6. Tautan

- Skema dan ERD lengkap: [`docs/DATABASE.md`](./DATABASE.md)
- Alur assignment: [`docs/03-user-flows.md`](./03-user-flows.md)
- Kontrak API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Roadmap: [`docs/06-roadmap-pengembangan.md`](./06-roadmap-pengembangan.md)
