# Database dan Model Domain — DormFlow

**Status:** dokumen kanonik untuk model data.
**Berlaku:** 9 Desember 2026.
**Ruang lingkup:** kondisi basis data saat ini, usulan model tower/unit/bedroom/bed, riwayat penugasan, kapasitas, migrasi, indeks, dan backup.

> **Cara membaca label**
> - **Kondisi saat ini (terverifikasi)** — bersumber dari `src/db/schema.ts`, `src/db/relations.ts`, migrasi, dan audit read-only.
> - **Usulan** — rancangan yang belum diimplementasikan dan belum disetujui.
> - **Perlu konfirmasi** — keputusan perusahaan yang tidak boleh diisi oleh penulis.

---

## 1. Glosarium Domain

| Istilah Indonesia | Istilah teknis | Definisi | Catatan |
|---|---|---|---|
| Gedung | `tower` | Bangunan atau blok tempat unit berada | Contoh: Tower H |
| Unit sewaan | `unit` | Unit apartment yang disewa perusahaan | Sering disebut “mess” dalam percakapan; **jangan** dipakai sebagai nama tabel |
| Kamar tidur | `bedroom` | Ruang tidur di dalam unit | Satu unit umumnya 1–2 kamar (asumsi) |
| Tempat tidur | `bed` | Slot tidur fisik, termasuk tingkat bawah/atas | Satu bed maksimal satu penghuni aktif |
| Penghuni | `employee` | Karyawan, kontrak, atau magang/PKL yang ditempatkan | Data master, bukan akun login |
| Penugasan | `assignment` | Hubungan historis antara penghuni dan bed | Memiliki tanggal mulai dan selesai |
| Pemimpin kamar | `bedroom_leader` | Penghuni yang ditunjuk memimpin kamar tidur | Bukan peran login otomatis |
| Masa sewa | `lease` | Periode perusahaan menyewa unit | Berbeda dari masa tinggal penghuni |

**Aturan penulisan:** gunakan “unit” untuk unit sewaan, “kamar tidur” untuk bedroom, dan “tempat tidur” untuk bed. Istilah “mess” dan “room” hanya boleh muncul saat merujuk label antarmuka lama atau nama kolom lama.

---

## 2. Kondisi Saat Ini (Terverifikasi)

### 2.1 Tabel

#### `profiles`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | — | PK; sama dengan `auth.users.id` |
| `username` | `text` | ya | — | Nama pengguna |
| `email` | `text` | ya | — | Unik |
| `avatar_url` | `text` | ya | — | URL avatar |
| `created_at` | `timestamptz` | tidak | `now() AT TIME ZONE 'utc'` | — |
| `bussines_do` | `bussines_do` | ya | — | Enum: Animation, Analytics, Mining, Other |
| `role` | `role` | ya | — | **Peran pekerjaan**, bukan peran aplikasi |
| `bussines_name` | `text` | ya | — | — |
| `bussines_location` | `text` | ya | — | — |
| `name` | `text` | ya | — | Dipakai untuk cek onboarding |

#### `mess`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `bigint` identity | tidak | — | PK |
| `user_id` | `uuid` | tidak | — | FK ke `profiles.id`, cascade |
| `name` | `text` | tidak | — | Unik global |
| `location` | `text` | ya | — | — |
| `capacity_room` | `bigint` | ya | `30` | Batas jumlah `rooms` |
| `type` | `mess_type` | tidak | `mixture` | male/female/mixture |
| `deskripcion` | `text` | ya | — | Salah eja; dipertahankan |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `status` | `status` | tidak | `active` | active/not-active |
| `status_capacity` | `capacity` | tidak | `available` | full/available; diperbarui trigger |
| `capacity_employe` | `bigint` | ya | — | Informasional |

#### `rooms`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `bigint` identity | tidak | — | PK |
| `user_id` | `uuid` | tidak | — | FK ke `profiles.id`, cascade |
| `mees_id` | `bigint` | tidak | — | FK ke `mess.id`, cascade; **salah eja, kanonik** |
| `name` | `text` | tidak | — | Unik global |
| `capacity` | `bigint` | ya | `6` | Jumlah penghuni yang diizinkan |
| `deskripcion` | `text` | ya | — | — |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `status` | `status` | tidak | `active` | active/not-active |
| `status_capacity` | `capacity` | tidak | `available` | full/available; diperbarui trigger |
| `type` | `mess_type` | tidak | `mixture` | male/female/mixture |

#### `employes`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `bigint` identity | tidak | — | PK |
| `user_id` | `uuid` | tidak | — | FK ke `profiles.id`, cascade |
| `name` | `text` | tidak | — | Unik global |
| `birth` | `date` | ya | — | — |
| `phone` | `text` | ya | — | Data pribadi |
| `nik` | `bigint` | ya | — | Data pribadi |
| `address` | `text` | ya | — | Data pribadi |
| `email` | `text` | ya | — | Data pribadi |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `gender` | `gender` | tidak | `male` | male/female |
| `role` | `role` | tidak | `other` | Peran pekerjaan |
| `status` | `status` | tidak | `active` | active/not-active |
| `roomId` | `bigint` | ya | — | FK ke `rooms.id`, `ON DELETE SET NULL` |

### 2.2 Enum

| Enum | Nilai |
|---|---|
| `status` | `active`, `not-active` |
| `capacity` | `full`, `available` |
| `gender` | `male`, `female` |
| `mess_type` | `male`, `female`, `mixture` |
| `role` | `supervisor`, `operator`, `engineer`, `mechanic`, `technician`, `driver`, `HRD`, `other` |
| `bussines_do` | `Animation`, `Analytics`, `Mining`, `Other` |

### 2.3 Relasi dan aturan hapus

```text
profiles 1 ──< mess 1 ──< rooms 1 ──< employes
   1             1           1            1
 (id)        (user_id)    (mees_id)    ("roomId")
```

- `mess.user_id`, `rooms.user_id`, `employes.user_id` → `profiles.id` `ON DELETE CASCADE`.
- `rooms.mees_id` → `mess.id` `ON DELETE CASCADE`.
- `employes."roomId"` → `rooms.id` `ON DELETE SET NULL`.
- Nama `mess`, `rooms`, dan `employes` unik global, bukan unik per pemilik.

**Risiko:** cascade dari `profiles` dapat menghapus seluruh data hunian; `ON DELETE SET NULL` pada `employes."roomId"` menghapus informasi unit tanpa jejak. Model usulan harus mengganti perilaku ini dengan arsip dan `RESTRICT` untuk data yang memiliki riwayat.

### 2.4 Trigger dan status kapasitas

| Trigger | Tabel/event | Perilaku |
|---|---|---|
| `trigger_update_room_capacity` | `employes` I/U/D | Menghitung semua karyawan di room; `full` jika jumlah ≥ `rooms.capacity` |
| `trigger_update_mess_capacity` | `rooms` I/U/D | Menghitung room; `full` jika semua room `full` (setelah migrasi `0002`) |
| `trigger_room_capacity_change` | `rooms` UPDATE | Menghitung ulang status room saat kapasitas berubah |
| `trigger_mess_capacity_change` | `mess` UPDATE | Menghitung ulang status mess saat kapasitas berubah |
| `handle_new_user` | `auth.users` INSERT | Membuat baris `profiles` |

**Keterbatasan terverifikasi:**

- Penghitung room memasukkan semua karyawan tanpa melihat `status`; karyawan `not-active` tetap dihitung.
- Tidak ada konsep bed, sehingga kapasitas tidak dapat dipetakan ke tempat tidur fisik.
- Status disimpan dan dapat menjadi tidak konsisten bila data diubah di luar trigger.
- Trigger menghitung baris setiap mutasi; tanpa indeks, biaya akan naik seiring data.

### 2.5 RLS dan akses aplikasi

- RLS aktif di `profiles`, `mess`, `rooms`, dan `employes`.
- Policy SELECT/UPDATE/DELETE memakai `auth.uid() = user_id`; `profiles` memakai `auth.uid() = id`.
- Ada **dua policy INSERT permissive** pada `mess`, `rooms`, dan `employes`: satu `true` untuk `authenticated`, satu `auth.uid() = user_id` untuk `public`. Karena permissive digabung dengan OR, policy ini tidak membatasi `user_id` secara efektif.
- Aplikasi memakai koneksi Drizzle sebagai role `postgres`, sehingga **RLS dilewati**. Otorisasi harus dilakukan di kode.
- **Usulan:** gunakan role aplikasi non-superuser, aktifkan RLS sebagai lapisan kedua, dan tetap scope `owner_id` di setiap query.

### 2.6 Migrasi dan drift

- `0000` dan `0001` membuat `beds` dan `employes.bed` yang tidak ada di database live.
- `schema.ts` tidak memuat `beds`; runtime konsisten dengan live, tetapi riwayat migrasi tidak.
- `0002` idempotent dan memperbaiki aturan status mess.
- Tidak ada journal migrasi Drizzle yang dapat dijadikan baseline di live.

**Aturan:** jangan memutar ulang `0000`/`0001`. Baseline baru harus dibuat dari skema live, bukan dari riwayat lama.

---

## 3. Model Usulan

### 3.1 Hierarki

```text
Tower 1 ──< Unit 1 ──< Bedroom 1 ──< Bed
                 │           │
                 │           └──< Bedroom leader
                 ├──< Lease
                 ├──< Facility
                 └──< Maintenance ticket

Employee 1 ──< Assignment >── 1 Bed
```

**Asumsi yang perlu dikonfirmasi:**

- Satu unit umumnya memiliki maksimal dua kamar tidur.
- Satu kamar tidur maksimal empat penghuni.
- Tempat tidur dapat bertingkat (bunk bed).
- Unit berada di dalam tower; tidak ada unit tanpa tower.
- Satu unit disewa perusahaan untuk periode tertentu.

### 3.2 ERD Usulan

```mermaid
erDiagram
    APP_USERS {
        uuid id PK
        text email UK
        text full_name
        text status
        timestamptz created_at
    }
    ROLES {
        text code PK
        text name
        text description
    }
    USER_ROLE_SCOPES {
        bigint id PK
        uuid user_id FK
        text role_code FK
        bigint tower_id FK
        bigint unit_id FK
        date valid_from
        date valid_to
    }
    TOWERS {
        bigint id PK
        uuid owner_id FK
        text code
        text name
        text address
        text status
    }
    LEASES {
        bigint id PK
        bigint unit_id FK
        text lease_number
        date start_date
        date end_date
        text status
        text contract_url
    }
    UNITS {
        bigint id PK
        bigint tower_id FK
        uuid owner_id FK
        text code
        text name
        integer floor
        text unit_number
        text status
        text gender_policy
        integer max_bedrooms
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
        uuid owner_id FK
        text external_id
        text full_name
        text nik
        text email
        text phone
        date birth_date
        text gender
        text employment_type
        text job_role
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
        text notes
    }
    AUDIT_LOGS {
        bigint id PK
        uuid actor_id FK
        text entity_type
        bigint entity_id
        text action
        jsonb before_data
        jsonb after_data
        timestamptz created_at
    }
    FACILITIES {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        text name
        text category
        integer quantity
        text condition
        text notes
    }
    MAINTENANCE_TICKETS {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        bigint bed_id FK
        bigint facility_id FK
        text title
        text description
        text priority
        text status
        uuid reported_by FK
        uuid assigned_to FK
        timestamptz opened_at
        timestamptz resolved_at
    }
    MAINTENANCE_ATTACHMENTS {
        bigint id PK
        bigint ticket_id FK
        bigint media_asset_id FK
        text caption
    }
    MEDIA_ASSETS {
        bigint id PK
        uuid owner_id FK
        text entity_type
        bigint entity_id
        text cloudinary_public_id UK
        text secure_url
        text resource_type
        text access_mode
        text status
        timestamptz created_at
        timestamptz deleted_at
    }
    UNIT_RULES {
        bigint id PK
        bigint unit_id FK
        bigint tower_id FK
        text title
        text body
        date effective_from
        date effective_to
        boolean is_active
    }
    DUTY_SCHEDULES {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        bigint employee_id FK
        date duty_date
        text task
        text status
        uuid created_by FK
    }
    BEDROOM_LEADERS {
        bigint id PK
        bigint bedroom_id FK
        bigint employee_id FK
        date started_at
        date ended_at
    }
    IMPORT_BATCHES {
        bigint id PK
        uuid owner_id FK
        text type
        text filename
        text status
        integer total_rows
        integer valid_rows
        integer error_rows
        text idempotency_key UK
        timestamptz created_at
        timestamptz committed_at
    }
    IMPORT_ROW_ERRORS {
        bigint id PK
        bigint batch_id FK
        integer row_number
        text column_name
        text error_code
        text message
        jsonb raw_data
    }
    INTEGRATION_SYNC_RUNS {
        bigint id PK
        text source
        text status
        timestamptz started_at
        timestamptz finished_at
        jsonb stats
        text error_message
    }
    INTEGRATION_CONFLICTS {
        bigint id PK
        text external_id
        text field_name
        text local_value
        text remote_value
        text status
        text resolution
        uuid resolved_by FK
        timestamptz created_at
    }
    NOTIFICATION_OUTBOX {
        bigint id PK
        text channel
        text recipient
        text template
        jsonb payload
        text status
        integer attempts
        timestamptz scheduled_at
        timestamptz sent_at
    }

    APP_USERS ||--o{ USER_ROLE_SCOPES : has
    ROLES ||--o{ USER_ROLE_SCOPES : grants
    APP_USERS ||--o{ TOWERS : owns
    APP_USERS ||--o{ UNITS : owns
    APP_USERS ||--o{ EMPLOYEES : owns
    APP_USERS ||--o{ ASSIGNMENTS : assigns
    APP_USERS ||--o{ AUDIT_LOGS : acts
    APP_USERS ||--o{ IMPORT_BATCHES : creates
    TOWERS ||--o{ UNITS : contains
    TOWERS ||--o{ USER_ROLE_SCOPES : scopes
    UNITS ||--o{ USER_ROLE_SCOPES : scopes
    UNITS ||--o{ BEDROOMS : contains
    UNITS ||--o{ LEASES : leased_by
    UNITS ||--o{ FACILITIES : has
    UNITS ||--o{ MAINTENANCE_TICKETS : has
    UNITS ||--o{ UNIT_RULES : governed_by
    UNITS ||--o{ DUTY_SCHEDULES : schedules
    BEDROOMS ||--o{ BEDS : contains
    BEDROOMS ||--o{ FACILITIES : has
    BEDROOMS ||--o{ MAINTENANCE_TICKETS : has
    BEDROOMS ||--o{ DUTY_SCHEDULES : schedules
    BEDROOMS ||--o{ BEDROOM_LEADERS : led_by
    BEDS ||--o{ ASSIGNMENTS : assigned_to
    BEDS ||--o{ MAINTENANCE_TICKETS : has
    EMPLOYEES ||--o{ ASSIGNMENTS : receives
    EMPLOYEES ||--o{ BEDROOM_LEADERS : leads
    EMPLOYEES ||--o{ DUTY_SCHEDULES : performs
    FACILITIES ||--o{ MAINTENANCE_TICKETS : reported_on
    MAINTENANCE_TICKETS ||--o{ MAINTENANCE_ATTACHMENTS : has
    MEDIA_ASSETS ||--o{ MAINTENANCE_ATTACHMENTS : used_by
    IMPORT_BATCHES ||--o{ IMPORT_ROW_ERRORS : reports
```

> Catatan: `AUDIT_LOGS`, `MEDIA_ASSETS`, dan `NOTIFICATION_OUTBOX` memakai referensi polimorfik (`entity_type` + `entity_id`) agar dapat dipakai lintas modul. Trade-off-nya: tidak ada foreign key langsung; validasi dilakukan di aplikasi dan audit.

### 3.3 Tabel Usulan dan Alasan

| Tabel | Alasan | Fase |
|---|---|---|
| `app_users`, `roles`, `user_role_scopes` | Memisahkan akun login, peran, dan batas akses | MVP |
| `towers` | Gedung fisik; menggantikan peran `mess` sebagai pengelompokan | MVP |
| `units` | Unit sewaan; menggantikan peran `rooms` | MVP |
| `leases` | Masa sewa dan peringatan berakhir | MVP |
| `bedrooms` | Kamar tidur di dalam unit | MVP |
| `beds` | Slot tidur fisik; dasar kapasitas | MVP |
| `employees` | Data master karyawan/magang, terpisah dari akun | MVP |
| `assignments` | Riwayat penugasan dan perpindahan | MVP |
| `audit_logs` | Jejak perubahan kritis | MVP |
| `facilities` | Fasilitas unit/kamar dan kondisinya | Fase 2 |
| `maintenance_tickets`, `maintenance_attachments` | Laporan kerusakan dan bukti | Fase 2 |
| `media_assets` | Metadata Cloudinary dan lifecycle | Fase 2 |
| `unit_rules` | Aturan hunian | Fase 2 |
| `duty_schedules` | Jadwal tugas | Fase 3 |
| `bedroom_leaders` | Pimpinan kamar | Fase 2 |
| `import_batches`, `import_row_errors` | Impor dengan pratinjau dan error | Fase 2 |
| `integration_sync_runs`, `integration_conflicts` | Sinkronisasi API dan review konflik | Fase 4 |
| `notification_outbox` | Notifikasi WhatsApp/in-app yang tahan gagal | Fase 3 |

---

## 4. Aturan Kapasitas

### 4.1 Definisi

- **Bed aktif** = `beds.status = 'active'` dan berada di bedroom/unit yang aktif.
- **Assignment aktif** = `assignments.status = 'active'` dan `ended_at IS NULL`.
- **Occupancy** = jumlah assignment aktif.
- **Kapasitas unit** = jumlah bed aktif di seluruh bedroom unit.
- **Kapasitas bedroom** = jumlah bed aktif di bedroom tersebut.

### 4.2 Status turunan

Jangan menyimpan `status_capacity` sebagai sumber kebenaran. Gunakan view:

```sql
-- Usulan, bukan migrasi final
CREATE VIEW v_bedroom_occupancy AS
SELECT
  b.id AS bedroom_id,
  b.unit_id,
  COUNT(bed.id) FILTER (WHERE bed.status = 'active') AS bed_count,
  COUNT(a.id) FILTER (WHERE a.status = 'active' AND a.ended_at IS NULL) AS occupant_count
FROM bedrooms b
LEFT JOIN beds bed ON bed.bedroom_id = b.id
LEFT JOIN assignments a ON a.bed_id = bed.id
GROUP BY b.id, b.unit_id;

CREATE VIEW v_unit_occupancy AS
SELECT
  u.id AS unit_id,
  u.tower_id,
  COALESCE(SUM(bo.bed_count), 0) AS bed_count,
  COALESCE(SUM(bo.occupant_count), 0) AS occupant_count,
  COALESCE(SUM(bo.bed_count), 0) - COALESCE(SUM(bo.occupant_count), 0) AS available_beds
FROM units u
LEFT JOIN v_bedroom_occupancy bo ON bo.unit_id = u.id
GROUP BY u.id, u.tower_id;
```

Status tampilan:

- `full` jika `bed_count > 0` dan `available_beds = 0`.
- `available` jika `available_beds > 0`.
- `maintenance` jika unit/bedroom sedang tidak dapat dipakai.
- `empty` jika belum ada bed aktif.

### 4.3 Constraint kunci

```sql
-- Satu assignment aktif per penghuni
CREATE UNIQUE INDEX uq_active_assignment_per_employee
  ON assignments (employee_id)
  WHERE status = 'active' AND ended_at IS NULL;

-- Satu assignment aktif per bed
CREATE UNIQUE INDEX uq_active_assignment_per_bed
  ON assignments (bed_id)
  WHERE status = 'active' AND ended_at IS NULL;

-- Tanggal konsisten
ALTER TABLE assignments
  ADD CONSTRAINT chk_assignment_dates
  CHECK (ended_at IS NULL OR ended_at >= started_at);

ALTER TABLE assignments
  ADD CONSTRAINT chk_assignment_planned_end
  CHECK (planned_end_at IS NULL OR planned_end_at >= started_at);

-- Satu pemimpin aktif per bedroom
CREATE UNIQUE INDEX uq_active_leader_per_bedroom
  ON bedroom_leaders (bedroom_id)
  WHERE ended_at IS NULL;
```

**Catatan:** partial unique index adalah pengaman terakhir; aplikasi tetap harus mengunci baris (`SELECT ... FOR UPDATE`) dan mengembalikan `409 Conflict` dengan pesan yang jelas.

### 4.4 Aturan bisnis database

1. Assignment hanya boleh menunjuk bed yang aktif dan berada di unit dengan lease aktif (kecuali kebijakan lain).
2. Assignment tidak boleh tumpang tindih untuk penghuni atau bed yang sama.
3. Bed/unit/bedroom yang memiliki assignment aktif tidak boleh dihapus keras.
4. Penghuni yang dinonaktifkan tidak otomatis menghapus assignment; assignment harus ditutup dengan alasan.
5. Perubahan kapasitas (menghapus/menonaktifkan bed) harus ditolak jika masih ada penghuni aktif.
6. Gender policy harus divalidasi di aplikasi dan, bila memungkinkan, di trigger/constraint.
7. Semua perubahan assignment, penghapusan, dan perubahan peran dicatat di `audit_logs`.

---

## 5. Riwayat Penugasan

### 5.1 Siklus hidup

```text
draft → active → transferred (assignment lama ended, assignment baru active)
                 ├→ moved_out (ended_at, end_reason)
                 ├→ cancelled (sebelum mulai)
                 └→ expired (planned_end_at terlewati; perlu tindakan admin)
```

### 5.2 Operasi transaksi

**Assign:**

1. Kunci bed target (`SELECT ... FOR UPDATE`).
2. Pastikan bed aktif, unit aktif, lease aktif.
3. Pastikan penghuni aktif dan belum punya assignment aktif.
4. Pastikan gender/kebijakan unit sesuai.
5. Insert assignment aktif.
6. Catat audit log.
7. Commit.

**Transfer:**

1. Kunci assignment lama dan bed tujuan.
2. Tutup assignment lama (`ended_at = effective_date`, `status = 'transferred'`, `end_reason`).
3. Insert assignment baru.
4. Catat audit log dengan `from_bed_id` dan `to_bed_id`.
5. Commit; jika gagal, seluruh transaksi rollback.

**Move-out:**

1. Kunci assignment aktif.
2. Set `ended_at`, `status = 'ended'`, `end_reason`.
3. Catat audit log.
4. Jangan hapus assignment.

### 5.3 Tanggal dan zona waktu

- Tanggal bisnis (`started_at`, `ended_at`, `planned_end_at`) memakai `date` dengan zona Asia/Jakarta.
- Waktu audit memakai `timestamptz`.
- Perpindahan pada hari yang sama diperbolehkan; urutan ditentukan oleh `created_at` dan audit log.
- Backdate memerlukan izin khusus dan alasan; validasi agar tidak menimpa assignment aktif lain.

---

## 6. Rencana Migrasi

### 6.1 Prinsip

- **Jangan replay migrasi lama.** Buat baseline dari skema live.
- **Expand, backfill, contract.** Tambah struktur baru, isi data, verifikasi, baru hapus struktur lama.
- **Tidak ada kehilangan riwayat.** Data lama dipertahankan selama transisi.
- **Dapat diuji di salinan.** Jalankan di database staging sebelum produksi.
- **Idempotent.** Migrasi dapat dijalankan ulang tanpa efek ganda.

### 6.2 Tahap

**Tahap 0 — Baseline**

1. Ambil dump skema live (read-only).
2. Buat migrasi baseline `0003_baseline.sql` yang mencerminkan live.
3. Tandai migrasi `0000`/`0001` sebagai historis dan tidak dijalankan.
4. Dokumentasikan di README dan `AGENTS.md`.

**Tahap 1 — Struktur baru**

1. Buat `towers`, `units`, `bedrooms`, `beds`, `leases`, `employees`, `assignments`, `audit_logs`, `app_users`, `roles`, `user_role_scopes`.
2. Tambahkan kolom `legacy_mess_id`, `legacy_room_id`, `legacy_employee_id` pada tabel baru untuk pemetaan.
3. Buat view kompatibilitas `v_legacy_rooms` dan `v_legacy_employees` agar aplikasi lama tetap membaca data.

**Tahap 2 — Backfill**

1. `mess` → `towers` (atau `units` bila baris ternyata unit tunggal; perlu keputusan).
2. `rooms` → `units`.
3. `employes` → `employees`.
4. Buat `bedrooms` dan `beds` dari denah yang dikonfirmasi; jangan menebak dari `capacity`.
5. Buat assignment awal dari `employes.roomId` hanya jika bed sudah diketahui; jika belum, tandai `needs_review` dan pertahankan `legacy_room_id`.
6. Verifikasi jumlah: setiap `employes` memiliki tepat satu assignment aktif atau status `needs_review`.

**Tahap 3 — Cutover**

1. Aplikasi baru menulis ke tabel baru.
2. Aplikasi lama menjadi read-only atau dihentikan.
3. Hapus kolom/tabel lama setelah periode stabil dan backup.
4. Simpan arsip skema lama untuk audit.

### 6.3 Pertanyaan migrasi yang harus dijawab

1. Apakah setiap baris `mess` adalah tower, atau ada yang sebenarnya unit?
2. Bagaimana denah kamar tidur dan bed per unit?
3. Apakah data penghuni lama harus direkonstruksi tanggal masuknya?
4. Apakah `employes.roomId` yang kosong berarti belum ditempatkan atau data hilang?
5. Apakah ada unit yang disewa tetapi belum dipakai?
6. Apakah ada penghuni yang menempati unit tanpa assignment resmi?

---

## 7. Indeks dan Performa

### 7.1 Indeks minimum yang diusulkan

| Tabel | Indeks | Alasan |
|---|---|---|
| `towers` | `(owner_id)`, `(owner_id, code)` | Filter pemilik dan kode |
| `units` | `(tower_id)`, `(owner_id)`, `(owner_id, status)` | Daftar unit per tower |
| `bedrooms` | `(unit_id)` | Daftar kamar per unit |
| `beds` | `(bedroom_id)`, `(bedroom_id, status)` | Occupancy |
| `leases` | `(unit_id, status)`, `(end_date)` | Peringatan sewa |
| `employees` | `(owner_id, status)`, `(owner_id, external_id)`, `(owner_id, nik)` | Pencarian dan duplikat |
| `assignments` | `(employee_id, ended_at)`, `(bed_id, ended_at)`, `(status, planned_end_at)` | Riwayat dan expiry |
| `maintenance_tickets` | `(unit_id, status)`, `(status, priority)` | Daftar kerja |
| `media_assets` | `(entity_type, entity_id)`, `(status)` | Lifecycle |
| `audit_logs` | `(entity_type, entity_id)`, `(actor_id, created_at)` | Audit |
| `notification_outbox` | `(status, scheduled_at)` | Worker |

### 7.2 Catatan performa

- Occupancy view dapat menjadi mahal pada data besar; pertimbangkan materialized view atau tabel counter dengan trigger setelah data tumbuh.
- Jangan menambahkan indeks tanpa mengukur; gunakan `EXPLAIN (ANALYZE, BUFFERS)`.
- Trigger kapasitas saat ini menghitung baris; pastikan indeks FK tersedia.
- Gunakan pagination keyset untuk daftar besar; offset pagination cukup untuk MVP.
- Semua query harus menyertakan `owner_id` atau scope unit/tower.

---

## 8. Backup dan Pemulihan

### 8.1 Kondisi saat ini

- Database berada di Supabase cloud. Kebijakan backup, retensi, dan PITR bergantung pada paket yang dipilih. **Perlu konfirmasi** ke pemilik proyek.
- Tidak ada prosedur restore yang terdokumentasi di repositori.
- Tidak ada uji restore berkala.

### 8.2 Usulan

| Aspek | Usulan | Catatan |
|---|---|---|
| Backup penuh | Harian | Simpan di lokasi terpisah dari database |
| WAL/PITR | Jika tersedia | Memungkinkan pemulihan ke titik waktu |
| Retensi | Ditetapkan manajemen | Mempertimbangkan kebutuhan audit dan privasi |
| Uji restore | Berkala | Minimal sebelum go-live dan setelah perubahan besar |
| Backup sebelum migrasi | Wajib | Simpan dump + verifikasi checksum |
| Enkripsi | Wajib | Saat transit dan saat disimpan |
| Akses | Terbatas | Hanya tim IT yang berwenang |
| Dokumentasi | Runbook | Langkah restore, kontak, dan verifikasi |

**Target RPO/RTO belum ditetapkan.** Dokumen ini tidak mengarang angka; manajemen perlu menetapkan toleransi kehilangan data dan waktu pemulihan.

### 8.3 On-premises

Jika hosting on-premises dipilih:

- PostgreSQL dengan `pgBackRest` atau alat setara.
- Backup penuh + incremental + WAL archiving.
- Salinan off-site.
- Monitoring kapasitas disk dan kegagalan backup.
- Uji restore ke server terpisah.

---

## 9. Keamanan Data

- **PII:** nama, NIK, email, telepon, alamat, tanggal lahir. Batasi akses berdasarkan peran.
- **Enkripsi:** TLS untuk koneksi; enkripsi at-rest sesuai kemampuan hosting.
- **Least privilege:** role aplikasi tidak boleh `postgres`; pisahkan role baca/tulis.
- **RLS:** aktifkan sebagai lapisan kedua; jangan mengandalkan RLS saja jika koneksi memakai superuser.
- **Audit:** catat akses dan perubahan data sensitif.
- **Retensi:** hapus/anonimkan data sesuai kebijakan; jangan menyimpan PII di log.
- **Backup:** perlakukan sebagai data sensitif; enkripsi dan batasi akses.
- **Cloudinary:** lihat `docs/MEDIA_CLOUDINARY.md` untuk klasifikasi dan akses.

---

## 10. Keputusan yang Perlu Dikonfirmasi

1. Apakah hierarki tower → unit → bedroom → bed sesuai kondisi lapangan?
2. Berapa jumlah tower, unit, kamar tidur, dan bed sebenarnya?
3. Apakah ada unit yang tidak berada di tower?
4. Apakah “mess” di perusahaan selalu berarti unit, atau kadang gedung?
5. Kebijakan gender dan unit campuran.
6. Durasi sewa unit dan siapa yang mengelola kontrak.
7. Apakah riwayat lama direkonstruksi atau mulai dari go-live?
8. Target RPO/RTO dan masa retensi data.
9. Siapa yang berwenang menghapus/arsip data.
10. Apakah database akan tetap di Supabase, pindah ke Neon, atau on-premises?

---

## 11. Tautan Terkait

- Kebutuhan produk: [`docs/PRD.md`](./PRD.md)
- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- API: [`docs/API_CONTRACTS.md`](./API_CONTRACTS.md)
- Media: [`docs/MEDIA_CLOUDINARY.md`](./MEDIA_CLOUDINARY.md)
- Roadmap: [`docs/ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)
- Audit: [`docs/reports/analysis/08-audit-dokumentasi-dan-konsep.md`](./reports/analysis/08-audit-dokumentasi-dan-konsep.md)
