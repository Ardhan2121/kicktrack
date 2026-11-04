# Backend Plan — KickTrack

Rencana implementasi backend `apps/api` (NestJS 12 + Prisma 7 + SQLite). Urutan linear dari pondasi termudah ke fitur paling kompleks. Setiap task mengacu ke kode business rule (`docs/BUSINESS_RULES.md`). **Status: seluruh fase inti sudah terimplementasi** (per November 2025); dokumen ini kini berfungsi sebagai catatan arsitektur + sisa pekerjaan.

## Keputusan Desain (Final)

| #   | Keputusan | Detail                                                                                                                                                                                                                                                                                                                                                 |
| --- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Auth      | httpOnly cookie: `access` (TTL 15m) + `refresh` (TTL 7d), rotasi refresh saat refresh, revoke di logout. `SameSite=Lax` (cukup aman untuk demo localhost; review untuk produksi lintas domain). CORS: `origin: FRONTEND_URL` eksplisit + `credentials: true`. **Terimplementasi.** Satu browser = satu baris `RefreshToken` (hash di DB).                 |
| D2  | Waktu     | **Waktu bisnis** (tanggal_main, startTime/endTime sesi, jam operasional): string (`yyyy-MM-dd`, `HH:mm`), wall-clock venue + `VenueSettings.timezone` (IANA, default `Asia/Jakarta`, bisa diubah owner). **Waktu audit** (`createdAt`, `updatedAt`, `expiresAt`, `voidedAt`, ActivityLog): `DateTime` UTC via Prisma `@default(now())` / `@updatedAt`. **Terimplementasi** di `bookings/venue-clock.ts`. |
| D3  | Validasi  | Reuse `@repo/contracts` (zod) di API lewat `ZodValidationPipe` per-body (bukan global pipe). Task prasyarat: `@repo/contracts` perlu script `build` (tsc → `dist`). **Terimplementasi.**                                                                                                                                                                              |
| D4  | Prioritas | Alur booking end-to-end didahulukan; Fase 5 (reports) versi minimal. → Divergasi: laporan akhir jauh lebih kaya dari minimal (trend, occupancy, segmen, piutang).                                                                                                                       |
| D5  | Database  | SQLite via `better-sqlite3`, Prisma 7. Cukup untuk demo 1 venue; migrasi ke Postgres nanti tanpa ubah schema. **Terimplementasi.**                                                                                                                                                                                                                     |
| D6  | Enum      | Enum hanya di `@repo/contracts` (zod). Database pakai `String` **tanpa `@default`** — SQLite tidak menegakkan enum, jadi tidak ada enforcement yang hilang. Service wajib mengisi nilai eksplisit saat create (mis. `status: "booked"`). **Terimplementasi.**                                           |

## Fase 0 — Pondasi ✅

1. ✅ `packages/contracts`: script `build` (tsc → dist) + `exports` map ke `dist`; `"@repo/contracts": "*"` di `apps/api` dependencies.
2. ✅ Dep API: `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `bcrypt`, plus `@nestjs/schedule` (untuk cron auto-release) dan `cookie-parser`.
3. ✅ `main.ts`: `cookieParser()`, `enableCors({ origin: FRONTEND_URL, credentials: true })`, global `ValidationPipe({ whitelist: true, transform: true })`. Port default `3001`.
4. ✅ `.env.example` (copy `apps/api/.env` tanpa nilai secret).
5. ✅ `schema.prisma` + migrasi. Model final: `User` (+`RefreshToken`), `Customer`, `FieldType`, `FieldUnit`, `VenueSettings` (`timezone`, `minDownPaymentPercent`, `operatingHours` Json), `PricingSlot`, `Booking`, `BookingSession` (`pricePerSession` snapshot), `Transaction` (+`receiptNumber` unique, kolom `verifiedBy*` & `voidedBy*`), `ActivityLog` (`beforeValue`/`afterValue` Json, `actorName` snapshot). **Divergasi dari plan awal:** `PricingRule` (rentang `startTime–endTime`) diubah jadi `PricingSlot` per titik jam mulai (satu tarif per sesi per tipe/hari); `RescheduleHistory` **dihapus dari schema** (reschedule ditunda final, bukan sekadar tidak dipakai).
6. ✅ Index kritis: `Customer.phone @unique` (BR-CUST-002), `@@unique([fieldUnitId, date, startTime])` di `BookingSession` (BR-SLOT-003), `@@unique([fieldTypeId, day, startTime])` di `PricingSlot`, `Booking.code @unique`, `@@index([date, status])`.
7. ✅ Seed (`prisma/seed.ts`): owner dari `SEED_OWNER_*` (bcrypt), VenueSettings default (minDpPercent 50, `Asia/Jakarta`), contoh FieldType + FieldUnit + PricingSlot.

**Acceptance:** ✅ `prisma migrate` + seed bersih; `GET /` masih Hello World.

## Fase 1 — Auth ✅

8. ✅ `AuthModule` / `AuthService`: `POST /auth/login` (bcrypt verify, set cookie), `POST /auth/refresh` (rotasi + revoke token lama), `POST /auth/logout` (revoke). Cek `isActive` dan role (BR-AUTH-001). Validasi via `@repo/contracts/auth`.
9. ✅ `JwtAuthGuard` + decorator `@Public()` + `RolesGuard` + `@Roles()` + `@ActiveUser()`.
10. ✅ Bonus di luar plan: `PATCH /auth/password` (ganti password, verifikasi password lama) dan `GET /auth/me` (profil user aktif).
11. ✅ Admin: fetch wrapper `credentials: "include"` (`apps/admin/lib/api/client.ts`), middleware/proxy proteksi route, redirect role (owner → dashboard, employee → schedule).

**Acceptance:** ✅ login salah → 401 `INVALID_CREDENTIALS`; refresh rotasi; logout meng-invalidate refresh token.

## Fase 2 — Master data (owner-only) ✅

12. ✅ `VenueSettingsModule`: `GET /venue-settings` (owner + employee), `PATCH /venue-settings` (owner-only): jam operasional per weekday, `minDownPaymentPercent`, `timezone` (BR-DP-001, BR-FLD-004).
13. ✅ `FieldsModule`: `field-types` & `field-units` CRUD owner-only (deactivate via `PATCH .../:id/status`, BR-FLD-002/003); `GET /fields` gabungan terbuka untuk employee. Unit wajib terhubung tepat satu tipe.
14. ✅ `PricingModule` — **divergasi dari plan**: tarif disimpan sebagai `PricingSlot` per titik jam mulai (bukan rentang `startTime–endTime`), jadi tidak ada validasi overlap; anti-bentrok diganti unique constraint `(fieldTypeId, day, startTime)` + upsert. Endpoint: `GET /pricing-slots`, `PUT /pricing-slots/:fieldTypeId` (owner-only, upsert batch) + validasi slot harus di dalam jam operasional (`PRICING_SLOTS_INVALID`).

## Fase 3 — Pelanggan ✅

15. ✅ `CustomerModule`: `GET` list/detail, `POST` untuk owner+employee; `PATCH` dan `PATCH :id/status` (soft nonaktif, BR-CUST-003) owner-only. Normalisasi telepon `0`/`62`/`+62` → `62...` via `@repo/contracts/shared/phone` + cek unique (BR-CUST-002). Segmen pelanggan dihitung saat read via `classifyCustomerSegment` (BR-CRM-002).

## Fase 4 — Booking core (kritis) ✅

16. ✅ `GET /availability?date&fieldTypeId&startTime&sessionCount` → harga per sesi + total + minimumDownPayment (snapshot `minDownPaymentPercent`) + daftar unit tersedia untuk **seluruh** sesi, tanpa mengunci (BR-SLOT-004/005, BR-PRICE-003/004/005).
17. ✅ `POST /bookings` — atomik (nested create: Booking + BookingSession(s) + Transaction DP awal, status `booked`); retry kode booking/no. kwitansi maks 5x; bentrok slot dideteksi dari unique violation `P2002` → 409 `SLOT_UNAVAILABLE`. Reject DP < minimum (`INSUFFICIENT_DOWN_PAYMENT`, termasuk nol) dan bayar > total (`PAYMENT_EXCEEDS_TOTAL`). Mendukung pilihan unit spesifik atau fallback otomatis unit pertama yang tersedia.
18. ✅ Status engine (`bookings-status.service.ts`) — **lebih lengkap dari plan awal**:
    - Transisi legal: `booked → checked-in | no-show | cancelled`; `checked-in → completed`; sisanya terminal.
    - **Gating hari**: `checked-in`/`no-show` hanya boleh pada tanggal booking itu sendiri (jam venue) → `BOOKING_NOT_TODAY`.
    - **Gating sesi**: `checked-in`/`no-show` hanya setelah jam mulai sesi → `SESSION_NOT_STARTED`. Jam selesai sengaja tidak disegel supaya staf masih bisa mengoreksi lupa check-in di hari yang sama.
    - **Gating pelunasan**: `checked-in`/`completed` wajib lunas → `OUTSTANDING_PAYMENT_REQUIRED`.
    - **Cancelled & no-show melepas slot**: sesi dihapus sehingga jam sama bisa di-rebook; **DP terhangus** dan sisa tagihan tidak dihitung sebagai piutang (dibuang di laporan & dashboard).
19. ✅ **Auto-release cron** (`bookings-auto-release.service.ts`, `@nestjs/schedule`): tiap 15 menit, booking `booked` yang sesinya sudah semua lewat (tanggal < hari ini, atau hari ini dengan `endTime` ≤ jam venue sekarang) dan masih ada sisa tagihan → dibatalkan otomatis (`cancelled`), sesi dihapus, ActivityLog aktor "Sistem" dengan `reason: AUTO_RELEASE`. Booking lunas tidak disentuh (staf yang menandai check-in/no-show). Guard `updateMany where status: "booked"` mencegah dobel-cancel dengan operator.
20. ✅ `TransactionsModule` — **divergasi dari plan**: hanya alur pembayaran. `GET /transactions` + `POST /transactions` (`{ bookingId, amount }`, owner+employee): payment langsung `verified` (tanpa alur pending/verify), nomor kwitansi unik harian, block bayar jika booking sudah selesai/batal/lunas, maksimal = sisa tagihan (`PAYMENT_EXCEEDS_TOTAL`). **Fitur void tidak diimplementasikan** (tidak ada endpoint void; kolom `voidedBy*`/`voidReason` hanya ada di schema, status `void` tetap dikecualikan dari perhitungan `netPaid`).
21. ❌ `RescheduleModule`: DITUNDA, tidak diimplementasikan; model juga sudah dibuang dari schema.

**Acceptance:** ✅ dua `POST /bookings` konkuren untuk slot sama → tepat satu sukses; bayar 0 / kurang dari DP / lebih dari total → 400.

## Fase 5 — Reports ✅ (melebihi versi minimal)

22. ✅ `ActivityLog` ditulis pada tiap mutasi status, pembayaran, dan auto-release (BR-HIST-001/002), disematkan langsung di response booking (tanpa endpoint `GET /activity` — **plan `/activity` dibuang**).
23. ✅ `ReportsModule` — `GET /reports?start&end` satu endpoint gabungan: ringkasan (nilai & jumlah booking aktif, pembayaran bersih, piutang, okupansi rata-rata), trend harian, baris per unit (sesi/booking/okupansi/revenue), segmen pelanggan, top 3 pelanggan, dan daftar sisa tagihan. Konversi `createdAt` UTC → tanggal venue pakai `Intl.DateTimeFormat` + `timezone` settings (BR-RPT-002). Booking `cancelled`/`no-show` dikecualikan dari nilai booking dan piutang (DP hangus).

## Fase 6 — Modul tambahan & integrasi FE ✅

24. ✅ `EmployeesModule` (di luar plan awal): CRUD karyawan owner-only (`GET/POST/PATCH /employees`, `PATCH :id/status` aktif/nonaktif), role selalu `employee`, email unique, password di-hash bcrypt.
25. ✅ `ScheduleModule` (di luar plan awal): `GET /schedule?date&fieldTypeId` → entry per sesi untuk tampilan jadwal harian.
26. ✅ `DashboardModule` (di luar plan awal): `GET /dashboard?date` — timeline unit hari ini, booking menunggu tindakan (pending), ringkasan pembayaran hari ini.
27. ✅ Ganti mock `apps/admin/features/*/data/*` dengan fetch ke API via `apps/admin/lib/api/client.ts` (loading/error state tersedia).
28. ✅ README KickTrack + e2e vitest (`test/app.e2e-spec.ts`, `npm run test:e2e`); unit test per modul (`*.spec.ts`).

## Catatan Terbuka

- CSRF: `SameSite=Lax` aman untuk localhost (satu site); untuk produksi lintas domain perlu review lebih lanjut.
- SQLite cukup untuk demo; jika nanti konkurensi tinggi, migrasi ke Postgres tanpa perubahan schema.
- Void pembayaran (BR-PAY-006) belum dibangun: tidak ada endpoint void, kolom schema sudah disiapkan. Jika nanti dibutuhkan, tambahkan `POST /transactions/:id/void` owner-only dengan alasan wajib.
- Fitur reschedule tetap ditunda tanpa jejak schema.
