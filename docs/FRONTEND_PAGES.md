# Rencana Halaman Frontend KickTrack

Dokumen ini memuat daftar halaman frontend MVP KickTrack berdasarkan `docs/PRD.md` dan `docs/BUSINESS_RULES.md`. Implementasi setiap halaman wajib mengikuti `docs/FRONTEND_RULES.md`.

## Status

- [x] Selesai
- [ ] Belum dikerjakan

## Halaman Utama

| Status | Halaman                      | Route                       | Akses              | Isi Utama                                                                                               |
| :----: | ---------------------------- | --------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------- |
|  [x]   | Login                        | `/login`                    | Publik             | Form email dan kata sandi untuk owner dan karyawan aktif.                                               |
|  [ ]   | Dashboard                    | `/dashboard`                | Owner              | Ringkasan booking, penggunaan sesi, pendapatan, tagihan, performa lapangan, dan segmen pelanggan.       |
|  [x]   | Jadwal Lapangan              | `/schedule`                 | Owner dan karyawan | Kalender atau timeline per unit, filter tanggal dan tipe lapangan, serta pengecekan slot dan harga.     |
|  [x]   | Daftar Booking               | `/bookings`                 | Owner dan karyawan | Daftar booking dengan pencarian dan filter berdasarkan tanggal, status booking, dan status pembayaran.  |
|  [x]   | Buat Booking                 | `/bookings/new`             | Owner dan karyawan | Memilih pelanggan, sumber booking, jadwal, melihat harga dan minimal DP, lalu mencatat pembayaran awal. |
|  [x]   | Detail Booking               | `/bookings/[id]`            | Owner dan karyawan | Jadwal, rincian sesi dan harga, pembayaran, status, serta riwayat perubahan booking.                    |
|  [ ]   | Reschedule Booking (DITUNDA) | `/bookings/[id]/reschedule` | -                  | Ditunda, tidak dikerjakan pada MVP saat ini.                                                            |
|  [x]   | Daftar Pelanggan             | `/customers`                | Owner dan karyawan | Pencarian pelanggan, filter segmen dan status, serta penambahan pelanggan.                              |
|  [x]   | Detail Pelanggan             | `/customers/[id]`           | Owner dan karyawan | Profil, statistik kunjungan, segmen, riwayat booking, pembayaran, preferensi, dan catatan internal.     |
|  [x]   | Transaksi                    | `/transactions`             | Owner dan karyawan | Daftar Payment beserta status Verified atau Void.                                                       |
|  [ ]   | Laporan                      | `/reports`                  | Owner              | Analitik periode, nilai booking, pembayaran bersih, sisa tagihan, performa lapangan, dan pelanggan.     |
|  [ ]   | Riwayat Aktivitas            | `/activity`                 | Owner              | Audit perubahan status dan Void.                                                                        |

## Halaman Pengaturan Owner

| Status | Halaman          | Route                 | Isi Utama                                                               |
| :----: | ---------------- | --------------------- | ----------------------------------------------------------------------- |
|  [x]   | Pengaturan Venue | `/settings/venue`     | Jam operasional setiap hari dan persentase minimal DP.                  |
|  [x]   | Lapangan         | `/settings/fields`    | Pengelolaan tipe dan unit lapangan, termasuk status aktif.              |
|  [x]   | Tarif            | `/settings/pricing`   | Tarif berdasarkan tipe lapangan, hari, rentang jam, dan harga per sesi. |
|  [x]   | Karyawan         | `/settings/employees` | Penambahan, perubahan, serta aktivasi atau penonaktifan akun karyawan.  |

## Navigasi

### Karyawan

- Jadwal
- Booking
- Pelanggan
- Transaksi

### Owner

- Dashboard
- Jadwal
- Booking
- Pelanggan
- Transaksi
- Laporan
- Riwayat Aktivitas
- Pengaturan

Route `/` diarahkan berdasarkan role: owner menuju `/dashboard`, sedangkan karyawan menuju `/schedule`.

## Aksi Tanpa Halaman Terpisah

Aksi berikut dibuat sebagai dialog atau drawer agar jumlah route tetap sederhana:

- Tambah dan edit pelanggan.
- Tambah dan edit tipe lapangan.
- Tambah dan edit unit lapangan.
- Tambah dan edit tarif.
- Catat Payment.
- Void transaksi beserta alasannya (owner saja).
- Check-in pelanggan.
- Tandai booking selesai.
- Tandai booking sebagai no-show.
- Konfirmasi penonaktifan data.

Pembuatan booking tetap menggunakan halaman tersendiri karena memiliki alur dan validasi yang lebih kompleks. (Reschedule DITUNDA.)

## Urutan Pengerjaan

- [x] Membuat base app shell: sidebar, header, navigasi mobile, dan area konten.
- [ ] Menghubungkan pembatasan menu berdasarkan role setelah autentikasi tersedia.
- [x] Membuat halaman Jadwal Lapangan.
- [x] Membuat alur Buat Booking.
- [x] Membuat Daftar dan Detail Booking.
- [x] Membuat Daftar dan Detail Pelanggan.
- [x] Membuat halaman Transaksi.
- [ ] Membuat Dashboard owner.
- [x] Membuat pengaturan lapangan, tarif, jam operasional, dan minimal DP.
- [x] Membuat pengelolaan karyawan.
- [ ] Membuat Laporan dan Riwayat Aktivitas.

## Alur Demo Utama

Alur frontend utama yang diprioritaskan untuk demonstrasi:

```text
Login
-> Jadwal Lapangan
-> Buat Booking
-> Detail Booking
-> Catat Pembayaran
-> Check-in
-> Completed
```

Selama backend belum tersedia, halaman dapat menggunakan mock data dengan bentuk data yang mengikuti kontrak domain KickTrack.
