# Rencana Halaman Frontend KickTrack

Dokumen ini memuat daftar halaman frontend MVP KickTrack berdasarkan `docs/PRD.md` dan `docs/BUSINESS_RULES.md`. Implementasi setiap halaman wajib mengikuti `docs/FRONTEND_RULES.md`.

## Status

- [x] Selesai
- [ ] Belum dikerjakan

## Halaman Utama

| Status | Halaman         | Route             | Akses              | Isi Utama                                                                                                              |
| :----: | --------------- | ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
|  [x]   | Login           | `/login`          | Publik             | Form email dan kata sandi, kutipan olahraga acak, toggle tema, dan footer kredit tim dengan dialog anggota.             |
|  [x]   | Dashboard       | `/dashboard`      | Owner dan karyawan | Kartu KPI dengan animasi angka, jadwal berjalan (timeline), booking berikutnya, dan payment yang perlu ditindaklanjuti. |
|  [x]   | Jadwal Lapangan | `/schedule`       | Owner dan karyawan | Slot grid per unit dengan mikro-interaksi, filter tanggal, dan pembuatan booking langsung dari slot.                    |
|  [x]   | Daftar Booking  | `/bookings`       | Owner dan karyawan | Daftar booking dengan pencarian dan filter berdasarkan tanggal, status booking, dan status pembayaran.                  |
|  [x]   | Detail Booking  | `/bookings/[id]`  | Owner dan karyawan | Header status berjenjang (Alert), rincian sesi dan harga, meter pembayaran, aksi status, dan riwayat perubahan booking. |
|  [x]   | Daftar Pelanggan| `/customers`      | Owner dan karyawan | Pencarian pelanggan, filter segmen dan status, serta penambahan pelanggan.                                              |
|  [x]   | Detail Pelanggan| `/customers/[id]` | Owner dan karyawan | Profil, ringkasan nilai (heatmap kunjungan, kalender, grafik), riwayat booking, dan pintasan "Buat Booking".            |
|  [x]   | Transaksi       | `/transactions`   | Owner dan karyawan | Daftar Payment beserta status Verified atau Void.                                                                       |
|  [x]   | Laporan         | `/reports`        | Owner              | Kartu KPI dengan animasi angka, tren periode, performa lapangan, outstanding tagihan, segmen, dan pelanggan teratas.    |
|  [ ]   | Riwayat Aktivitas | `/activity`     | Owner              | Audit perubahan status dan Void. Belum dikerjakan.                                                                      |

Catatan: alur "Buat Booking" tidak memiliki halaman tersendiri; pembuatan booking terjadi dari slot grid di `/schedule` (lihat "Aksi Tanpa Halaman Terpisah").

## Halaman Pengaturan Owner

| Status | Halaman          | Route                 | Isi Utama                                                                          |
| :----: | ---------------- | --------------------- | ----------------------------------------------------------------------------------- |
|  [x]   | Pengaturan Venue | `/settings/venue`     | Jam operasional setiap hari, zona waktu, dan persentase minimal DP.                 |
|  [x]   | Lapangan         | `/settings/fields`    | Pengelolaan tipe dan unit lapangan, termasuk status aktif.                          |
|  [x]   | Tarif            | `/settings/pricing`   | Heatmap tarif berdasarkan tipe lapangan, hari, rentang jam, dan harga per sesi.     |
|  [x]   | Karyawan         | `/settings/employees` | Penambahan, perubahan, serta aktivasi atau penonaktifan akun karyawan.              |

## Navigasi

Navigasi dikelola di `apps/admin/config/navigation.ts` dan dibatasi berdasarkan permission yang didefinisikan di `apps/admin/config/authorization.ts`.

### Karyawan

- Dashboard
- Jadwal
- Booking
- Pelanggan
- Transaksi
- Laporan

### Owner

Semua menu karyawan, ditambah Pengaturan (Venue, Lapangan, Tarif, Karyawan).

Route `/` diarahkan ke `/dashboard` untuk semua role saat ini.

## Aksi Tanpa Halaman Terpisah

Aksi berikut dibuat sebagai dialog atau sheet agar jumlah route tetap sederhana:

- Buat booking: `BookingSheet` di halaman Jadwal. Slot dipilih langsung di slot grid (klik untuk anchor, Shift+klik untuk memperpanjang), sehingga durasi dan harga terkunci dari slot yang dipilih. Pelanggan dipilih lewat `CustomerPickerDialog` (Dialog berisi DataTable dengan pencarian) atau dibuat baru lewat `CustomerFormSheet` tanpa keluar dari sheet. Pintasan "Buat Booking" dari Detail Pelanggan mengisi pelanggan otomatis via query `?customerId=`.
- Ringkasan booking dari slot grid: `ScheduleBookingSheet`.
- Catat Payment: `BookingPaymentSheet` pada Detail Booking.
- Ubah status booking: `BookingStatusDialog` (check-in, selesai, no-show, batalkan).
- Tambah dan edit pelanggan: `CustomerFormSheet`.
- Tambah dan edit tipe serta unit lapangan: `FieldTypeFormSheet` dan `FieldUnitFormSheet`, termasuk dialog ubah status lapangan.
- Ubah status karyawan: `EmployeeStatusDialog`.
- Ganti kata sandi: `ChangePasswordSheet`.

## Urutan Pengerjaan

- [x] Membuat base app shell: sidebar, header, navigasi mobile, dan area konten.
- [x] Menghubungkan pembatasan menu berdasarkan permission setelah autentikasi tersedia.
- [x] Membuat halaman Jadwal Lapangan.
- [x] Membuat alur Buat Booking dari slot grid.
- [x] Membuat Daftar dan Detail Booking.
- [x] Membuat Daftar dan Detail Pelanggan.
- [x] Membuat halaman Transaksi.
- [x] Membuat Dashboard.
- [x] Membuat pengaturan lapangan, tarif, jam operasional, zona waktu, dan minimal DP.
- [x] Membuat pengelolaan karyawan.
- [x] Membuat Laporan.
- [ ] Membuat Riwayat Aktivitas.

## Alur Demo Utama

Alur frontend utama yang diprioritaskan untuk demonstrasi:

```text
Login
-> Jadwal Lapangan
-> Pilih slot (klik / Shift+klik)
-> Buat Booking (sheet, pilih pelanggan)
-> Detail Booking
-> Catat Pembayaran
-> Check-in
-> Completed
```
