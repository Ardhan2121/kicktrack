# KickTrack

**Sistem Informasi Manajemen Booking Lapangan Berbasis Web**

KickTrack adalah aplikasi web internal untuk mengelola pelanggan, lapangan, jadwal, booking, pembayaran, dan laporan sebuah venue olahraga. Aplikasi digunakan oleh **owner** dan **karyawan**; pelanggan tetap memesan melalui WhatsApp, telepon, media sosial, atau datang langsung. Booking baru dicatat setelah uang muka (DP) benar-benar diterima dan dipastikan oleh karyawan.

| Atribut         | Keterangan                                        |
| --------------- | ------------------------------------------------- |
| Produk          | KickTrack                                         |
| Pengguna        | Owner dan karyawan venue                          |
| Cakupan         | Satu venue dengan beberapa tipe dan unit lapangan |
| Kanal pelanggan | WhatsApp, telepon, media sosial, datang langsung  |
| Basis data      | SQLite melalui Prisma                             |

## Daftar Isi

1. [Ringkasan Sistem](#1-ringkasan-sistem)
2. [Cara Kerja Sistem](#2-cara-kerja-sistem)
3. [Diagram Sistem](#3-diagram-sistem)
4. [Aturan Bisnis Inti](#4-aturan-bisnis-inti)
5. [Model Data](#5-model-data)
6. [Menjalankan Sistem](#6-menjalankan-sistem)

---

## 1. Ringkasan Sistem

KickTrack memusatkan seluruh pencatatan operasional venue dalam satu aplikasi. Karyawan menggunakan aplikasi untuk mengecek ketersediaan, membuat booking, mencatat pembayaran, serta menandai kehadiran pelanggan. Owner menggunakan aplikasi yang sama untuk memantau performa venue, mengatur lapangan dan tarif, serta mengelola akun karyawan.

Sistem ini dirancang untuk mencegah dua masalah utama pada pengelolaan manual: **double booking** dan **pencatatan pembayaran yang tidak konsisten**. Kedua hal tersebut ditangani dengan cara memeriksa ulang ketersediaan di server, menghitung harga dari tarif yang tersimpan, dan menyimpan booking beserta sesinya dalam satu operasi basis data.

## 2. Cara Kerja Sistem

Alur operasional harian berjalan sebagai berikut:

1. Karyawan menerima permintaan pelanggan melalui WhatsApp, telepon, atau kedatangan langsung.
2. Karyawan memilih tanggal, tipe lapangan, jam mulai, dan jumlah sesi untuk mengecek ketersediaan serta harga.
3. Sistem menghitung total harga dan minimal DP berdasarkan tarif yang berlaku.
4. Pelanggan membayar DP di luar aplikasi.
5. Setelah uang dipastikan diterima, karyawan menyimpan booking. Sistem memeriksa ulang seluruh sesi, lalu mengunci jadwal dan mencatat pembayaran awal.
6. Pada hari bermain, karyawan menandai pelanggan sebagai hadir (check-in), tidak hadir (no-show), atau menyelesaikan sesi.
7. Pembayaran tambahan dapat dicatat selama booking masih berjalan.

**Peran pengguna**

| Peran    | Tanggung jawab utama                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------- |
| Owner    | Seluruh aktivitas karyawan, ditambah pengelolaan lapangan, tarif, akun karyawan, jam operasional, dan laporan bisnis |
| Karyawan | Pengecekan jadwal, pembuatan booking, pencatatan pembayaran, check-in, penyelesaian, no-show, dan pembatalan booking |

Prinsip penting yang berlaku di seluruh sistem: **server adalah sumber kebenaran**. Harga, ketersediaan, status pembayaran, dan status booking tidak ditentukan oleh antarmuka, melainkan dihitung dan divalidasi ulang oleh layanan API. Antarmuka hanya menampilkan hasil dan mengirimkan permintaan.

## 3. Diagram Sistem

### 3.1 Use Case Diagram

![Use Case Diagram KickTrack](docs/laporan/diagrams/rendered/use-case.png)

**Gambar 1. Use Case Diagram Sistem Informasi Booking Lapangan**

Diagram ini menunjukkan dua aktor, yaitu Owner dan Karyawan, beserta use case yang dapat mereka jalankan. Owner memiliki seluruh akses karyawan ditambah pengelolaan lapangan, tarif, karyawan, dan pengaturan venue. Karyawan berfokus pada operasional harian: melihat jadwal, membuat booking, mencatat pembayaran, check-in, serta membatalkan booking. Relasi `include` menandakan langkah yang selalu menyertai use case utama, misalnya pembuatan booking yang selalu memerlukan pengecekan ketersediaan dan pencatatan pembayaran.

### 3.2 Entity Relationship Diagram

![Entity Relationship Diagram KickTrack](docs/laporan/diagrams/rendered/erd.png)

**Gambar 2. Entity Relationship Diagram (ERD)**

ERD memperlihatkan entitas yang menyusun data sistem beserta relasinya. Satu pelanggan dapat memiliki banyak booking, dan satu booking terdiri atas satu atau beberapa sesi. Setiap sesi terikat pada satu unit lapangan, sehingga jadwal unit tersebut tidak dapat dipakai dua booking pada jam yang sama. Tipe lapangan menentukan tarif per jam dan menaungi sejumlah unit fisik. Pembayaran dan riwayat aktivitas melekat pada booking, sedangkan pengaturan venue berdiri sendiri sebagai konfigurasi tunggal.

Struktur ini menegakkan beberapa aturan penting: kombinasi unit, tanggal, dan jam mulai pada sesi bersifat unik; kombinasi tipe lapangan, hari, dan jam mulai pada tarif juga unik; serta nomor telepon pelanggan, kode booking, dan nomor kwitansi tidak dapat berulang.

### 3.3 Sequence Diagram — Membuat Booking dan Pembayaran DP

![Sequence Diagram Membuat Booking](docs/laporan/diagrams/rendered/sequence-booking.png)

**Gambar 3. Sequence Diagram Membuat Booking dan Pembayaran DP**

Alur dimulai ketika karyawan memilih tanggal, tipe lapangan, jam mulai, dan jumlah sesi. Sistem memeriksa ketersediaan seluruh sesi dan menghitung harga berdasarkan tarif per jam, lalu menampilkan total harga beserta minimal DP. Setelah pelanggan membayar DP dan karyawan memastikan uang diterima, sistem memeriksa ulang ketersediaan dan menyimpan booking, seluruh sesi, serta transaksi DP dalam satu operasi basis data. Booking langsung berstatus `Booked`, dan slot untuk seluruh sesi tersebut terkunci.

### 3.4 Sequence Diagram — Check-in dan No-show

![Sequence Diagram Check-in dan No-show](docs/laporan/diagrams/rendered/sequence-checkin.png)

**Gambar 4. Sequence Diagram Check-in dan No-show**

Pada hari booking, karyawan membuka detail booking dan sistem menampilkan status beserta gerbang waktu yang berlaku. Jika pelanggan hadir, karyawan melakukan check-in dan status berubah menjadi `CheckedIn`; sesi berjalan hingga nantinya ditandai `Completed`. Jika pelanggan tidak hadir, karyawan menandai `NoShow`; sistem menghapus seluruh sesi sehingga slot dapat dipesan ulang, dan DP dianggap hangus. Check-in dan no-show hanya dapat dilakukan pada tanggal booking dan setelah jam mulai sesi pertama.

### 3.5 Sequence Diagram — Pembatalan Booking

![Sequence Diagram Pembatalan Booking](docs/laporan/diagrams/rendered/sequence-cancel.png)

**Gambar 5. Sequence Diagram Pembatalan Booking**

Karyawan membuka detail booking lalu memilih aksi pembatalan. Sistem mengubah status menjadi `Cancelled`, menghapus seluruh sesi sehingga slot langsung bebas, menandai DP hangus, dan mencatat kejadian tersebut pada riwayat aktivitas booking. Sisa tagihan tidak lagi dihitung sebagai piutang, tetapi riwayat pembayaran dan snapshot jam tetap tersimpan untuk keperluan audit.

## 4. Aturan Bisnis Inti

### 4.1 Harga dan Minimal DP

Setiap sesi berdurasi satu jam dan dimulai pada jam penuh. Harga satu sesi diambil dari tarif yang berlaku untuk tipe lapangan, hari, dan jam mulai tersebut. Total harga booking adalah jumlah harga seluruh sesinya.

```text
Harga final       = jumlah harga seluruh sesi
Minimal DP        = ceil(harga final × persentase DP / 100)
Pembayaran bersih = total Payment terverifikasi
Sisa tagihan      = harga final - pembayaran bersih
```

Persentase minimal DP diatur owner dan nilai awalnya 50%. Harga final, persentase DP, nominal minimal DP, dan rincian harga per sesi disimpan sebagai snapshot pada booking, sehingga perubahan tarif hanya berlaku untuk booking berikutnya.

### 4.2 Syarat Booking

Booking hanya dapat dibuat jika seluruh syarat berikut terpenuhi:

- Pelanggan terdaftar dan berstatus aktif.
- Seluruh sesi berada dalam jam operasional venue dan pada tanggal yang sama.
- Setiap sesi memiliki tarif yang berlaku.
- Satu unit lapangan tersedia selama seluruh sesi yang dipilih.
- Pembayaran awal memenuhi minimal DP dan tidak melebihi harga final.

Jika salah satu syarat tidak terpenuhi, booking tidak disimpan dan slot tidak dikunci. Antarmuka menampilkan alasan penolakan agar karyawan dapat menawarkan jadwal lain.

### 4.3 Status Booking

```text
Booked ──► CheckedIn ──► Completed
   │
   ├────► NoShow
   └────► Cancelled
```

- `Booked` adalah status awal setelah DP diterima dan seluruh sesi terkunci.
- `CheckedIn` dan `Completed` hanya diizinkan jika sisa tagihan nol.
- `CheckedIn` dan `NoShow` hanya dapat dilakukan pada tanggal booking dan setelah jam mulai sesi.
- `NoShow` dan `Cancelled` adalah status akhir; sesi dilepas dan DP hangus.
- Setiap perubahan status dicatat pada riwayat aktivitas booking.

### 4.4 Pembayaran

Pembayaran dicatat setelah karyawan memastikan uang benar-benar diterima. Pembayaran tambahan dapat dilakukan selama booking masih berstatus `Booked` atau `CheckedIn`. Pembayaran yang melebihi sisa tagihan ditolak, dan pembayaran tidak dapat dihapus. Status pembayaran hanya terdiri atas dua kemungkinan: `PartiallyPaid` jika masih ada sisa tagihan, dan `Paid` jika sudah lunas.

### 4.5 Auto-Release Booking Tidak Dilunasi

Sistem menjalankan pemeriksaan setiap lima belas menit untuk mencari booking berstatus `Booked` yang seluruh sesinya sudah lewat dan masih memiliki sisa tagihan. Booking tersebut diubah menjadi `Cancelled`, sesinya dihapus agar slot dapat dijual kembali, DP hangus, dan riwayat mencatat pelaku **Sistem** dengan alasan `AUTO_RELEASE`. Booking yang sudah lunas tidak disentuh dan diserahkan kepada operator untuk ditandai check-in atau no-show.

### 4.6 Segmentasi Pelanggan

Segmentasi pelanggan dihitung dari booking yang berstatus `Completed` dan dievaluasi secara berurutan:

| Segmen    | Kriteria                                                                                     |
| --------- | -------------------------------------------------------------------------------------------- |
| `Passive` | Tidak memiliki booking selesai dalam 30 hari terakhir dan telah terdaftar lebih dari 30 hari |
| `Loyal`   | Minimal lima booking selesai dan setidaknya satu selesai dalam 30 hari terakhir              |
| `Active`  | Dua sampai empat booking selesai dan setidaknya satu selesai dalam 30 hari terakhir          |
| `New`     | Pelanggan lainnya dengan nol atau satu booking selesai                                       |

## 5. Model Data

| Entitas            | Peran                                                              |
| ------------------ | ------------------------------------------------------------------ |
| `users`            | Akun owner dan karyawan beserta role dan status aktif              |
| `refresh_tokens`   | Sesi refresh token yang disimpan dalam bentuk hash                 |
| `customers`        | Data pelanggan dengan nomor telepon unik ternormalisasi `62...`    |
| `field_types`      | Kelompok lapangan yang menentukan tarif                            |
| `field_units`      | Lapangan fisik yang memiliki jadwal sendiri                        |
| `pricing_slots`    | Tarif per tipe lapangan, hari, dan jam mulai                       |
| `bookings`         | Data booking, snapshot harga, DP, dan status                       |
| `booking_sessions` | Sesi satu jam yang mengunci unit pada tanggal dan jam tertentu     |
| `transactions`     | Pembayaran terverifikasi dengan nomor kwitansi unik                |
| `activity_logs`    | Riwayat aktivitas booking beserta pelaku dan nilai sebelum-sesudah |
| `venue_settings`   | Jam operasional, zona waktu, dan persentase minimal DP             |

**Constraint penting**

- Satu unit tidak dapat memiliki lebih dari satu sesi pada tanggal dan jam mulai yang sama.
- Satu tarif hanya ada untuk setiap kombinasi tipe lapangan, hari, dan jam mulai.
- Nomor telepon pelanggan, kode booking, dan nomor kwitansi bersifat unik.
- Nomor telepon disimpan dalam format kanonis `62...`, sehingga `0812...`, `62812...`, dan `+62812...` dikenali sebagai nomor yang sama.

**Nilai status dan enum utama**

| Enum             | Nilai                                                       |
| ---------------- | ----------------------------------------------------------- |
| Status booking   | `booked`, `checked-in`, `completed`, `no-show`, `cancelled` |
| Sumber booking   | `whatsapp`, `phone`, `social-media`, `walk-in`, `other`     |
| Segmen pelanggan | `new`, `active`, `loyal`, `passive`                         |
| Status transaksi | `verified`, `void`                                          |
| Role pengguna    | `owner`, `employee`                                         |

## 6. Menjalankan Sistem

### 6.1 Prasyarat

- Node.js **≥ 24**
- npm **11.12.1**
- Git

### 6.2 Instalasi

```bash
git clone <url-repositori>
cd project-uas
npm install
```

### 6.3 Konfigurasi Environment

```bash
cp apps/api/.env.example apps/api/.env
```

| Variabel              | Keterangan                                                         |
| --------------------- | ------------------------------------------------------------------ |
| `DATABASE_URL`        | Lokasi basis data SQLite                                           |
| `SEED_OWNER_EMAIL`    | Email akun owner saat seeding                                      |
| `SEED_OWNER_NAME`     | Nama akun owner saat seeding                                       |
| `SEED_OWNER_PASSWORD` | Kata sandi akun owner saat seeding                                 |
| `JWT_ACCESS_SECRET`   | Secret untuk access token (wajib)                                  |
| `JWT_REFRESH_SECRET`  | Secret tambahan pada contoh konfigurasi                            |
| `JWT_ACCESS_TTL`      | Masa berlaku access token (default `15m`)                          |
| `JWT_REFRESH_TTL`     | Masa berlaku refresh token (default `7d`)                          |
| `BCRYPT_SALT_ROUNDS`  | Jumlah putaran hashing kata sandi (default `10`)                   |
| `FRONTEND_URL`        | Origin admin yang diizinkan CORS (default `http://localhost:3000`) |
| `SEED_DEMO`           | Set `0` untuk melewati data demo pelanggan/booking/transaksi       |
| `SEED_RESET`          | Set `append` saat memakai `--yes` agar data demo tidak dihapus     |
| `SEED_FAKER_SEED`     | Seed Faker untuk nama pelanggan/karyawan/tim (default `20261112`)  |

Admin menggunakan `apps/admin/.env.local` dengan variabel `NEXT_PUBLIC_API_URL` yang mengarah ke API (default `http://localhost:3001`).

### 6.4 Migrasi dan Seed Database

```bash
npm run prisma:migrate --workspace=api

# Interaktif: isi jumlah pelanggan per segmen dan booking operasional
npm run seed --workspace=api

# Non-interaktif dengan nilai default (cocok untuk CI)
npm run seed --workspace=api -- --yes

# Hanya data dasar (owner, karyawan, lapangan, tarif)
SEED_DEMO=0 npm run seed --workspace=api
```

Seed membuat akun owner, 50 akun karyawan, pengaturan venue (`Asia/Jakarta`, buka 08.00–22.00, minimal DP 50%), tiga tipe lapangan dengan delapan unit, tarif per jam, serta pelanggan contoh beserta riwayat booking/transaksi. Jumlah pelanggan mengikuti input (default 40). Nama pelanggan, karyawan, dan tim dibuat dengan Faker locale `id_ID` secara deterministik, sehingga hasil seed tetap sama setiap kali dijalankan ulang.

Saat dijalankan interaktif, seed menanyakan:

| Opsi                      | Default | Keterangan                                        |
| ------------------------- | ------- | ------------------------------------------------- |
| Pelanggan loyal           | 6       | Rutin booking, minimal 5 sesi selesai             |
| Pelanggan aktif           | 10      | 2–4 sesi selesai, masih aktif                     |
| Pelanggan baru            | 8       | Baru mendaftar, maksimal 1 sesi selesai           |
| Pelanggan pasif           | 10      | Punya riwayat, tidak ada booking 30 hari terakhir |
| Pelanggan nonaktif        | 6       | Tidak punya riwayat booking                       |
| Booking no-show           | 8       | DP hangus, slot dilepas                           |
| Booking cancelled         | 6       | DP hangus, slot dilepas                           |
| Booking upcoming          | 12      | Booking masa depan                                |
| Booking hari ini          | 4       | Sebagian checked-in, sebagian belum               |
| Rentang histori           | 210     | Hari ke belakang untuk data selesai               |
| Rentang masa depan        | 14      | Hari ke depan untuk booking upcoming              |
| Reset data demo pelanggan | Ya      | Hapus booking/transaksi pelanggan seed lalu ulang |

Jumlah pelanggan bebas (minimal 1) dan tidak dibatasi 40. Mode reset menghapus booking/transaksi pelanggan seed, termasuk pelanggan seed lama yang tidak lagi masuk daftar saat ini; data pelanggan lain tetap aman. Gunakan `-- --yes` untuk memakai semua default, atau `SEED_RESET=append` bersama `--yes` untuk menambah data tanpa menghapus.

| Akun     | Email                                              | Kata sandi                      |
| -------- | -------------------------------------------------- | ------------------------------- |
| Owner    | `owner@kicktrack.id`                               | Mengikuti `SEED_OWNER_PASSWORD` |
| Karyawan | `karyawan.1@kicktrack.id` sampai `karyawan.50@...` | `changeme123`                   |

> Ganti kata sandi bawaan sebelum menggunakan aplikasi di luar lingkungan demo.

### 6.5 Menjalankan Aplikasi

```bash
# Menjalankan admin dan API sekaligus
npm run dev

# Menjalankan salah satu aplikasi saja
npx turbo dev --filter=admin
npx turbo dev --filter=api
```

- Admin: `http://localhost:3000`
- API: `http://localhost:3001`

### 6.6 Verifikasi dan Build

```bash
npm run test --workspace=api        # unit test API
npm run test:e2e --workspace=api    # end-to-end test API
npm run check-types                 # pemeriksaan tipe seluruh workspace
npm run lint                        # lint seluruh workspace
npm run format                      # format dengan Prettier
npm run build                       # build produksi
npm run start                       # menjalankan hasil build
```
