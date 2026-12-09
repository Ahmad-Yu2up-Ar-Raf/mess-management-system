# Kontrak API — DormFlow

**Status:** usulan kontrak untuk backend terpisah (Laravel) atau API masa depan. **Belum diimplementasikan.**
**Tanggal:** 9 Desember 2026.
**Terkait:** [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md), [`docs/DATABASE.md`](./DATABASE.md), [`docs/PRD.md`](./PRD.md).

> Jangan menganggap endpoint, field, atau status di bawah sebagai keputusan final. Kontrak ini adalah titik awal diskusi teknis dan harus disetujui sebelum implementasi.

---

## 1. Konvensi Umum

| Aspek | Ketentuan usulan |
|---|---|
| Base URL | `https://<host>/api/v1` |
| Format | JSON (`application/json`) |
| Encoding | UTF-8 |
| Tanggal bisnis | `YYYY-MM-DD` |
| Waktu audit | ISO 8601 UTC (`2026-12-09T08:00:00Z`) |
| Zona tampilan | `Asia/Jakarta` |
| Versi | Prefix `/v1`; perubahan breaking membuat `/v2` |
| Auth | Bearer token (Sanctum) atau cookie sesi untuk SPA |
| Bahasa error | Indonesia; kode error tetap bahasa Inggris |
| Request ID | Header `X-Request-Id` dikembalikan di response |
| Idempotency | Header `Idempotency-Key` untuk POST tertentu |

### 1.1 Header

```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
Accept-Language: id-ID
X-Request-Id: <uuid opsional>
Idempotency-Key: <uuid opsional>
```

### 1.2 Pagination

Request:

```http
GET /api/v1/employees?page=1&per_page=25&sort=full_name&direction=asc
```

Response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 25,
    "total": 199,
    "last_page": 8
  },
  "links": {
    "self": "/api/v1/employees?page=1&per_page=25",
    "next": "/api/v1/employees?page=2&per_page=25"
  }
}
```

Aturan:

- `per_page` maksimum 100.
- `sort` hanya kolom yang diizinkan; selain itu `422`.
- Filter yang tidak dikenal diabaikan atau `422` (pilih satu kebijakan dan dokumentasikan).
- Untuk daftar besar, sediakan keyset pagination (`cursor`) sebagai opsi.

### 1.3 Error

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim belum lengkap.",
    "details": [
      { "field": "nik", "message": "NIK wajib diisi." }
    ],
    "request_id": "req_01J..."
  }
}
```

Kode:

| HTTP | Kode | Kapan |
|---|---|---|
| 400 | `BAD_REQUEST` | Request tidak dapat diproses |
| 401 | `UNAUTHENTICATED` | Token tidak ada/kedaluwarsa |
| 403 | `FORBIDDEN` | Tidak berwenang/scope salah |
| 404 | `NOT_FOUND` | Data tidak ditemukan |
| 409 | `BED_OCCUPIED` | Bed sudah terisi |
| 409 | `ASSIGNMENT_CONFLICT` | Assignment aktif sudah ada |
| 409 | `CAPACITY_EXCEEDED` | Kapasitas terlampaui |
| 409 | `LEASE_EXPIRED` | Sewa unit tidak aktif |
| 409 | `IDEMPOTENCY_CONFLICT` | Kunci idempotensi bentrok |
| 422 | `VALIDATION_ERROR` | Validasi field gagal |
| 422 | `IMPORT_HAS_ERRORS` | Impor belum dapat di-commit |
| 429 | `RATE_LIMITED` | Terlalu banyak request |
| 500 | `INTERNAL_ERROR` | Kesalahan server |

### 1.4 Idempotency

- Wajib untuk `POST /assignments`, `POST /assignments/{id}/transfer`, `POST /imports/{id}/commit`, dan `POST /integrations/employees/sync`.
- Server menyimpan `Idempotency-Key` + hash payload selama 24 jam (usulan).
- Key sama + payload sama → kembalikan response pertama.
- Key sama + payload berbeda → `409 IDEMPOTENCY_CONFLICT`.

---

## 2. Autentikasi

| Method | Path | Fungsi | Auth |
|---|---|---|---|
| POST | `/auth/login` | Login | Publik |
| POST | `/auth/logout` | Logout/revoke token | Ya |
| GET | `/auth/me` | Profil + peran + scope | Ya |
| POST | `/auth/refresh` | Refresh token (jika bearer) | Ya |

Contoh login:

```json
POST /api/v1/auth/login
{
  "email": "admin@example.com",
  "password": "***"
}
```

```json
200 OK
{
  "data": {
    "token": "<token>",
    "user": {
      "id": "uuid",
      "full_name": "Admin Operasional",
      "roles": [
        { "code": "admin_area", "tower_ids": [1, 2] }
      ]
    }
  }
}
```

**Perlu konfirmasi:** apakah memakai cookie SPA (Sanctum stateful) atau bearer token; apakah SSO/MFA diperlukan.

---

## 3. Master Lokasi

### 3.1 Tower

| Method | Path | Fungsi |
|---|---|---|
| GET | `/towers` | Daftar tower (scope) |
| POST | `/towers` | Buat tower |
| GET | `/towers/{id}` | Detail tower |
| PATCH | `/towers/{id}` | Ubah tower |
| DELETE | `/towers/{id}` | Arsipkan tower |

Contoh:

```json
POST /api/v1/towers
{
  "code": "H",
  "name": "Tower H",
  "address": "Alamat sesuai kontrak sewa",
  "status": "active"
}
```

### 3.2 Unit

| Method | Path | Fungsi |
|---|---|---|
| GET | `/towers/{towerId}/units` | Daftar unit |
| POST | `/towers/{towerId}/units` | Buat unit |
| GET | `/units/{id}` | Detail unit + occupancy |
| PATCH | `/units/{id}` | Ubah unit |
| DELETE | `/units/{id}` | Arsipkan unit |
| GET | `/units/{id}/occupancy` | Occupancy unit |
| GET | `/units/{id}/layout` | Layout bedroom/bed |

Contoh:

```json
POST /api/v1/towers/1/units
{
  "code": "505",
  "name": "Tower H — Unit 505",
  "floor": 5,
  "unit_number": "505",
  "gender_policy": "male",
  "max_bedrooms": 2,
  "status": "active"
}
```

### 3.3 Lease

| Method | Path | Fungsi |
|---|---|---|
| GET | `/units/{id}/leases` | Riwayat sewa |
| POST | `/units/{id}/leases` | Buat sewa |
| PATCH | `/leases/{id}` | Ubah sewa |
| POST | `/leases/{id}/terminate` | Akhiri sewa |

```json
POST /api/v1/units/10/leases
{
  "lease_number": "LEASE-2026-001",
  "start_date": "2026-01-01",
  "end_date": "2026-12-31",
  "contract_url": "https://..."
}
```

**Perlu konfirmasi:** apakah kontrak sewa disimpan di Cloudinary atau sistem lain; jangan simpan dokumen sensitif di folder publik.

### 3.4 Bedroom dan bed

| Method | Path | Fungsi |
|---|---|---|
| GET | `/units/{id}/bedrooms` | Daftar kamar tidur |
| POST | `/units/{id}/bedrooms` | Buat kamar tidur |
| PATCH | `/bedrooms/{id}` | Ubah kamar tidur |
| DELETE | `/bedrooms/{id}` | Arsipkan kamar tidur |
| GET | `/bedrooms/{id}/beds` | Daftar bed |
| POST | `/bedrooms/{id}/beds` | Buat bed |
| PATCH | `/beds/{id}` | Ubah bed/status |
| DELETE | `/beds/{id}` | Arsipkan bed |

```json
POST /api/v1/bedrooms/20/beds
{
  "code": "A-01",
  "bunk_position": "lower",
  "status": "active"
}
```

Aturan:

- `DELETE` ditolak `409` jika ada assignment aktif.
- `status` bed: `active`, `out_of_service`, `archived`.
- `bunk_position`: `lower`, `upper`, `single`.

---

## 4. Karyawan dan Magang

| Method | Path | Fungsi |
|---|---|---|
| GET | `/employees` | Daftar + filter |
| POST | `/employees` | Buat |
| GET | `/employees/{id}` | Detail + riwayat assignment |
| PATCH | `/employees/{id}` | Ubah |
| DELETE | `/employees/{id}` | Arsipkan |
| GET | `/employees/{id}/assignments` | Riwayat assignment |
| GET | `/employees/search?q=` | Pencarian ringan untuk combobox |

Filter yang disarankan: `status`, `employment_type`, `gender`, `tower_id`, `unit_id`, `has_active_assignment`, `q`.

```json
POST /api/v1/employees
{
  "external_id": "HR-000123",
  "full_name": "Budi Santoso",
  "nik": "3201...",
  "email": "budi@example.com",
  "phone": "08...",
  "birth_date": "2000-01-31",
  "gender": "male",
  "employment_type": "intern",
  "job_role": "operator",
  "joined_at": "2026-07-01",
  "planned_end_at": "2026-12-31"
}
```

**Catatan:** `nik`, `email`, dan `phone` adalah PII. Jangan tampilkan penuh di log atau ekspor publik.

---

## 5. Assignment

### 5.1 Endpoint

| Method | Path | Fungsi |
|---|---|---|
| GET | `/assignments` | Daftar assignment (filter status/tanggal) |
| POST | `/assignments` | Assign ke bed |
| GET | `/assignments/{id}` | Detail |
| POST | `/assignments/{id}/transfer` | Pindah bed/unit |
| POST | `/assignments/{id}/move-out` | Check-out |
| PATCH | `/assignments/{id}/extend` | Perpanjang planned end |
| DELETE | `/assignments/{id}` | Batalkan assignment yang belum mulai (bukan hapus riwayat) |

### 5.2 Assign

```json
POST /api/v1/assignments
Idempotency-Key: 0f8c...
{
  "employee_id": 123,
  "bed_id": 456,
  "started_at": "2026-12-10",
  "planned_end_at": "2027-06-30",
  "notes": "Penempatan awal PKL"
}
```

```json
201 Created
{
  "data": {
    "id": 900,
    "employee_id": 123,
    "bed_id": 456,
    "status": "active",
    "started_at": "2026-12-10",
    "planned_end_at": "2027-06-30",
    "unit": { "id": 10, "name": "Tower H — Unit 505" },
    "bedroom": { "id": 20, "name": "Kamar A" },
    "bed": { "id": 456, "code": "A-02" }
  }
}
```

Error:

```json
409 Conflict
{
  "error": {
    "code": "BED_OCCUPIED",
    "message": "Tempat tidur ini sudah dihuni.",
    "request_id": "req_01J..."
  }
}
```

### 5.3 Transfer

```json
POST /api/v1/assignments/900/transfer
Idempotency-Key: 5b1d...
{
  "target_bed_id": 460,
  "effective_date": "2026-12-15",
  "reason": "Perpindahan kamar atas permintaan penghuni"
}
```

```json
200 OK
{
  "data": {
    "previous": { "id": 900, "status": "transferred", "ended_at": "2026-12-15" },
    "current": { "id": 901, "status": "active", "started_at": "2026-12-15" }
  }
}
```

Aturan:

- Transaksi atomik.
- `effective_date` tidak boleh sebelum `started_at` assignment lama.
- Tidak boleh menimpa assignment aktif lain.
- Alasan wajib.

### 5.4 Move-out

```json
POST /api/v1/assignments/901/move-out
{
  "ended_at": "2027-06-30",
  "reason": "Selesai masa PKL",
  "notes": "Check-out kamar sudah diverifikasi"
}
```

```json
200 OK
{
  "data": {
    "id": 901,
    "status": "ended",
    "ended_at": "2027-06-30",
    "end_reason": "Selesai masa PKL"
  }
}
```

### 5.5 Extend

```json
PATCH /api/v1/assignments/901/extend
{
  "planned_end_at": "2027-09-30",
  "reason": "Perpanjangan kontrak"
}
```

---

## 6. Occupancy dan Laporan

| Method | Path | Fungsi |
|---|---|---|
| GET | `/occupancy/summary` | Ringkasan global/tower |
| GET | `/occupancy/towers` | Occupancy per tower |
| GET | `/occupancy/units` | Occupancy per unit |
| GET | `/reports/expiring` | Assignment/lease yang akan berakhir |
| GET | `/reports/maintenance` | Ringkasan maintenance |
| GET | `/reports/occupancy.xlsx` | Ekspor |

Contoh ringkasan:

```json
GET /api/v1/occupancy/summary?tower_id=1
{
  "data": {
    "tower_id": 1,
    "beds": 80,
    "occupied": 72,
    "available": 8,
    "occupancy_rate": 0.9,
    "expiring_30_days": 5,
    "maintenance_open": 3
  }
}
```

**Catatan:** `occupancy_rate` dihitung dari bed aktif; dokumentasikan apakah bed `out_of_service` dikecualikan.

---

## 7. Fasilitas dan Maintenance

| Method | Path | Fungsi |
|---|---|---|
| GET | `/units/{id}/facilities` | Daftar fasilitas |
| POST | `/units/{id}/facilities` | Tambah fasilitas |
| PATCH | `/facilities/{id}` | Ubah kondisi |
| DELETE | `/facilities/{id}` | Arsipkan |
| GET | `/maintenance` | Daftar tiket |
| POST | `/maintenance` | Buat tiket |
| GET | `/maintenance/{id}` | Detail |
| PATCH | `/maintenance/{id}` | Ubah status/prioritas/assignee |
| POST | `/maintenance/{id}/resolve` | Selesaikan |
| POST | `/maintenance/{id}/attachments` | Hubungkan media |

```json
POST /api/v1/maintenance
{
  "unit_id": 10,
  "bedroom_id": 20,
  "bed_id": null,
  "facility_id": 5,
  "title": "AC tidak dingin",
  "description": "AC mengeluarkan suara dan tidak dingin sejak pagi.",
  "priority": "high",
  "reported_by": "uuid-penghuni"
}
```

Status: `open`, `in_progress`, `resolved`, `cancelled`.

**Perlu konfirmasi:** SLA per prioritas, siapa yang boleh menutup tiket, dan apakah tiket dapat dibuat oleh penghuni.

---

## 8. Impor

### 8.1 Alur

```text
POST /imports (upload) → preview → PATCH mapping → POST commit → GET result
```

| Method | Path | Fungsi |
|---|---|---|
| POST | `/imports` | Unggah file, buat batch |
| GET | `/imports/{id}` | Status + ringkasan |
| PATCH | `/imports/{id}/mapping` | Petakan kolom |
| GET | `/imports/{id}/preview` | Pratinjau baris |
| POST | `/imports/{id}/commit` | Commit baris valid |
| GET | `/imports/{id}/errors.xlsx` | Unduh error |
| GET | `/imports` | Riwayat batch |

Contoh commit:

```json
POST /api/v1/imports/77/commit
Idempotency-Key: 9d2...
{
  "mode": "valid_only",
  "duplicate_strategy": "skip"
}
```

`duplicate_strategy`: `skip`, `update`, `error`. Default `error` (aman).

Response:

```json
{
  "data": {
    "batch_id": 77,
    "status": "committed",
    "total_rows": 120,
    "created": 100,
    "updated": 0,
    "skipped": 15,
    "errors": 5
  }
}
```

Aturan:

- File maksimum (usulan) 10 MB / 5.000 baris; perlu konfirmasi.
- Formula tidak dieksekusi; hanya nilai sel.
- Baris invalid tidak memblokir baris valid jika mode `valid_only`, tetapi ringkasan wajib ditampilkan.
- Commit harus idempotent dan memiliki audit.
- Jangan mengimpor assignment pada fase ini.

---

## 9. Media Cloudinary

| Method | Path | Fungsi |
|---|---|---|
| POST | `/media/signature` | Tanda tangan upload |
| POST | `/media` | Daftarkan aset setelah upload |
| DELETE | `/media/{id}` | Arsipkan/hapus aset |
| GET | `/media` | Daftar aset (filter entitas) |

Contoh signature:

```json
POST /api/v1/media/signature
{
  "entity_type": "maintenance_ticket",
  "entity_id": 42,
  "resource_type": "image"
}
```

```json
200 OK
{
  "data": {
    "cloud_name": "dormflow",
    "api_key": "...",
    "timestamp": 1765000000,
    "folder": "dormflow/owner/1/tower-h/unit-505/maintenance",
    "public_id": "ticket-42-<uuid>",
    "signature": "...",
    "upload_url": "https://api.cloudinary.com/v1_1/dormflow/image/upload"
  }
}
```

**Perlu konfirmasi:** klasifikasi aset publik/privat, retensi, dan apakah dokumen sewa boleh di Cloudinary.

---

## 10. Integrasi Karyawan

| Method | Path | Fungsi | Auth |
|---|---|---|---|
| POST | `/integrations/employees/sync` | Jalankan sinkronisasi | Service account |
| GET | `/integrations/sync-runs` | Riwayat sinkronisasi | Admin |
| GET | `/integrations/conflicts` | Daftar konflik | Admin |
| POST | `/integrations/conflicts/{id}/resolve` | Selesaikan konflik | Admin |

Contoh sync:

```json
POST /api/v1/integrations/employees/sync
{
  "mode": "incremental",
  "updated_since": "2026-12-01T00:00:00Z"
}
```

Response:

```json
202 Accepted
{
  "data": {
    "sync_run_id": 12,
    "status": "queued"
  }
}
```

Aturan:

- Sinkronisasi tidak membuat assignment.
- Field yang konflik disimpan, bukan ditimpa.
- `external_id` menjadi kunci utama.
- Log tidak menyimpan PII berlebihan.
- Rate limit dan timeout ditentukan setelah API HR diketahui.

**Perlu konfirmasi:** keberadaan API, format, auth, dan pemilik data.

---

## 11. Audit Log

| Method | Path | Fungsi |
|---|---|---|
| GET | `/audit-logs` | Daftar audit (filter) |
| GET | `/audit-logs/{id}` | Detail |

Filter: `actor_id`, `entity_type`, `entity_id`, `action`, `from`, `to`.

Response tidak boleh membocorkan PII yang tidak perlu; `before_data`/`after_data` dapat diredaksi.

---

## 12. Rate Limit dan Performa

Usulan:

| Endpoint | Limit |
|---|---|
| Login | 5/menit per IP+email |
| Assignment/transfer | 30/menit per pengguna |
| Impor | 5/jam per pengguna |
| Sync integrasi | 10/jam per service account |
| Umum | 120/menit per pengguna |

Angka ini adalah titik awal, bukan SLA. Sesuaikan setelah pengukuran.

---

## 13. Kontrak yang Masih Terbuka

1. Apakah API memakai cookie SPA atau bearer token?
2. Apakah endpoint `/employees` menjadi sumber data tunggal atau hanya cache dari HR?
3. Apakah assignment dapat dijadwalkan di masa depan?
4. Apakah satu karyawan boleh memiliki assignment overlap untuk masa transisi?
5. Apakah unit dapat memiliki lebih dari satu lease aktif?
6. Apakah maintenance dapat dibuat tanpa akun?
7. Apakah foto maintenance wajib?
8. Apakah ekspor besar memakai async job?
9. Apakah API HR menyediakan webhook?
10. Bagaimana kebijakan retensi dan penghapusan PII?

---

## 14. Tautan Terkait

- Arsitektur: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- Data: [`docs/DATABASE.md`](./DATABASE.md)
- Kebutuhan: [`docs/PRD.md`](./PRD.md)
- Media: [`docs/MEDIA_CLOUDINARY.md`](./MEDIA_CLOUDINARY.md)
