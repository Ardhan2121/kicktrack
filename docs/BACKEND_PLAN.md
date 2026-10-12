# Backend Plan — KickTrack

Rencana implementasi backend `apps/api` (NestJS 12 + Prisma 7 + SQLite). Urutan linear dari pondasi termudah ke fitur paling kompleks. Setiap task mengacu ke kode business rule (`docs/BUSINESS_RULES.md`).

## Keputusan Desain (Final)

| #   | Keputusan | Detail                                                                                                                                                                                                                                                                                                                                                 |
| --- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Auth      | httpOnly cookie: `access` (TTL 15m) + `refresh` (TTL 7d), rotasi refresh saat refresh, revoke di logout. `SameSite=Lax` (cukup aman untuk demo localhost; review untuk produksi lintas domain). CORS: `origin: FRONTEND_URL` eksplisit + `credentials: true`.                                                                                          |
| D2  | Waktu     | **Waktu bisnis** (tanggal_main, startTime/endTime sesi, jam operasional): string (`yyyy-MM-dd`, `HH:mm`), wall-clock venue + `VenueSettings.timezone` (IANA, default `Asia/Jakarta`, bisa diubah owner). **Waktu audit** (`createdAt`, `updatedAt`, `expiresAt`, `voidedAt`, ActivityLog): `DateTime` UTC via Prisma `@default(now())` / `@updatedAt`. |
| D3  | Validasi  | Reuse `@repo/contracts` (zod) di API lewat `ZodValidationPipe`. Task prasyarat: `@repo/contracts` perlu script `build` (tsc → `dist`) karena Nest tidak bisa import TS mentah dari workspace saat `nest start` / `nest build`.                                                                                                                         |
| D4  | Prioritas | Alur booking end-to-end didahulukan; Fase 5 (reports) versi minimal.                                                                                                                                                                                                                                                                                   |
| D5  | Database  | SQLite via `better-sqlite3`, Prisma 7. Cukup untuk demo 1 venue; migrasi ke Postgres nanti tanpa ubah schema.                                                                                                                                                                                                                                          |
| D6  | Enum      | Enum hanya di `@repo/contracts` (zod). Database pakai `String` **tanpa `@default`** — SQLite tidak menegakkan enum, jadi tidak ada enforcement yang hilang. Service wajib mengisi nilai eksplisit saat create (mis. `status: "booked"`).                                                                                                               |

## Fase 0 — Pondasi

1. `packages/contracts`: tambah script `build` (tsc → dist) + `exports` map ke `dist`; tambah `"@repo/contracts": "*"` ke `apps/api` dependencies.
2. Dep API: `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `bcrypt`.
3. `main.ts`: `ConfigModule.forRoot({ isGlobal: true })`, global `ValidationPipe({ whitelist: true, transform: true })`, `enableCors({ origin: FRONTEND_URL, credentials: true })`.
4. `.env.example` (copy `apps/api/.env` tanpa nilai secret).
5. `schema.prisma` — model baru: `Customer`, `FieldType`, `FieldUnit`, `VenueSettings` (`timezone`, `minDpPercent`, `operatingHours`), `PricingRule` (`typeId`, `weekday`, `startTime`, `endTime`, `pricePerSession`), `Booking`, `BookingSession` (`bookingId`, `fieldUnitId`, `date`, `startTime`, `endTime`, `priceSnapshot`), `Transaction` (`bookingId`, `type`, `status`, `amount`, `voidReason?`), `ActivityLog` → `prisma migrate dev`. (Catatan: `RescheduleHistory` ada di schema tapi tidak dipakai karena fitur reschedule DITUNDA.)
6. Index kritis: `Customer.phone @unique` (BR-CUST-002) · `@@unique([fieldUnitId, date, startTime])` di `BookingSession` (BR-SLOT-003).
7. Seed: owner dari `SEED_OWNER_*` (hash bcrypt), VenueSettings default (minDpPercent 50, timezone Asia/Jakarta), 1 FieldType + 1 FieldUnit + 1 PricingRule contoh.

**Acceptance:** `npm run prisma:migrate && npm run seed` bersih; `GET /` masih `Hello World!`.

## Fase 1 — Auth

8. `AuthModule` / `AuthService`: `POST /auth/login` (bcrypt verify, set cookie), `POST /auth/refresh` (rotasi + revoke token lama), `POST /auth/logout` (revoke). Validasi request pakai `@repo/contracts/auth`. Cek `isActive` dan role (BR-AUTH-001).
9. `JwtAuthGuard` + decorator `@Public()` + `RolesGuard('owner')` + `@ActiveUser()`.
10. Admin: fetch wrapper `credentials: "include"`, `LoginForm` → POST login, middleware proteksi route `(app)`, redirect role (owner → dashboard, employee → schedule).

**Acceptance:** login salah → 401 + `errorSchema` `INVALID_CREDENTIALS`; refresh melakukan rotasi; logout meng-invalidate refresh token.

## Fase 2 — Master data (owner-only)

11. `VenueSettingsModule`: CRUD jam operasional per weekday, `minDpPercent`, `timezone` (BR-DP-001, BR-FLD-004).
12. `FieldModule`: FieldType + FieldUnit CRUD, deactivate-only (BR-FLD-002/003); unit wajib terhubung tepat satu tipe.
13. `PricingModule`: PricingRule CRUD + validasi tidak ada overlap rentang jam per (typeId, weekday) (BR-PRICE-002).

## Fase 3 — Pelanggan

14. `CustomerModule`: CRUD + normalisasi telepon `0` / `62` / `+62` → `62...` sebelum save (BR-CUST-002), soft nonaktif (BR-CUST-003), segmen pelanggan dihitung di read (BR-CRM-002).

## Fase 4 — Booking core (kritis)

15. `GET /availability?date&typeId&startTime&sessions` → harga per sesi + total + daftar unit yang tersedia untuk **seluruh** sesi, tanpa mengunci (BR-SLOT-004/005, BR-PRICE-003/004/005).
16. `POST /bookings` — **atomik** (`prisma.$transaction`): re-check ketersediaan → pilih unit → insert Booking + BookingSession(s) + Payment awal → status `Booked`; snapshot `minDpPercent` dan harga per sesi (BR-SLOT-006, BR-BOOK-003/004, BR-DP-002, BR-PRICE-006). Reject kalau DP < minimum (termasuk nol), kalau bayar > total (`PAYMENT_EXCEEDS_TOTAL`), atau salah satu sesi sudah terambil.
17. Status engine: transisi legal hanya `Booked → CheckedIn → Completed` dan `Booked → NoShow` (BR-STS-002/003/005).
18. `TransactionModule` (versi simpel, spesifikasi — endpoint belum terimplementasi): Payment create langsung `Verified` (tanpa alur verify/pending), void owner-only dengan alasan wajib (BR-PAY-006), status pembayaran derived: `PartiallyPaid` / `Paid` (BR-PAY-009).
19. `RescheduleModule`: DITUNDA, tidak diimplementasikan pada MVP saat ini.

**Acceptance:** e2e — dua `POST /bookings` konkuren untuk slot sama → tepat satu sukses; bayar 0 dan bayar lebih dari total → 400.

## Fase 5 — Minimal reports

20. `ActivityLog` ditulis di tiap mutasi status dan Void (BR-HIST-001/002) + `GET /activity`.
21. Tiga endpoint laporan: nilai booking per `tanggal_main` (BR-RPT-001), Payment per tanggal transaksi — konversi `createdAt` UTC ke timezone venue saat query (BR-RPT-002), total sisa tagihan positif dari seluruh booking (BR-RPT-003).

## Fase 6 — Integrasi FE & polish

22. Ganti mock `apps/admin/features/*/data/*` dengan fetch ke API (loading.tsx / error.tsx sudah tersedia).
23. README KickTrack (cara jalan, port 3000/3001, akun seed) + e2e vitest: login → availability → booking → payment → checkin.

## Catatan Terbuka

- Bentuk `LoginResponseSchema` mungkin perlu penyesuaian (token lives di cookie, response cukup berisi user).
- CSRF: `SameSite=Lax` aman untuk localhost (satu site); untuk produksi lintas domain perlu review lebih lanjut.
- SQLite cukup untuk demo; jika nanti konkurensi tinggi, migrasi ke Postgres tanpa perubahan schema.
- Perlu keputusan nanti: apakah admin FE pakai refresh-token rotation otomatis saat access expired.
