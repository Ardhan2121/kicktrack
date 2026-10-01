# Product Requirements Document: KickTrack

## 1. Ringkasan Produk

KickTrack adalah aplikasi web internal untuk mengelola pelanggan, lapangan, jadwal, booking, pembayaran, dan laporan venue futsal. Aplikasi digunakan oleh owner dan karyawan; pelanggan tetap memesan melalui WhatsApp, telepon, media sosial, atau datang langsung.

KickTrack tidak menahan slot berdasarkan percakapan atau permintaan pelanggan. Booking baru dicatat setelah uang muka (DP) benar-benar diterima dan diverifikasi oleh karyawan. Setelah seluruh sesi dipastikan tersedia, booking langsung disimpan sebagai `Booked`.

| Atribut         | Nilai                                                |
| --------------- | ---------------------------------------------------- |
| Produk          | KickTrack                                            |
| Tahap           | Minimum Viable Product (MVP)                         |
| Cakupan         | Satu venue dengan beberapa tipe dan unit lapangan    |
| Pengguna        | Owner dan karyawan venue                             |
| Kanal pelanggan | WhatsApp, telepon, media sosial, dan datang langsung |

## 2. Tujuan

- Mencegah double booking.
- Menghitung harga secara konsisten berdasarkan tipe lapangan, hari, dan jam.
- Memastikan hanya pelanggan yang sudah membayar DP yang tercatat sebagai booking.
- Menyatukan riwayat pelanggan, booking, dan pembayaran.
- Membantu owner memantau operasional, pendapatan, tagihan, dan pelanggan.

## 3. Batasan MVP

- Tidak ada akun atau portal pelanggan.
- Tidak ada booking mandiri oleh pelanggan.
- Tidak ada payment gateway; pembayaran terjadi di luar aplikasi.
- Tidak ada Draft atau penahanan slot sementara.
- Tidak ada pembatalan booking.
- Tidak ada promo, voucher, membership, atau harga coret.
- Tidak ada booking lintas tanggal.
- Tidak ada multi-venue, ekspor laporan, atau notifikasi otomatis.

## 4. Pengguna dan Hak Akses

### 4.1 Owner

Owner memiliki seluruh akses karyawan serta dapat:

- Mengelola akun karyawan.
- Mengelola tipe dan unit lapangan.
- Mengatur jam operasional, tarif, dan persentase minimal DP.
- Memverifikasi Refund dan melakukan Void terhadap transaksi terverifikasi.
- Melihat dashboard dan laporan bisnis.

### 4.2 Karyawan

Karyawan dapat:

- Mengelola pelanggan.
- Mengecek harga dan ketersediaan tanpa membuat booking.
- Membuat booking setelah DP diterima.
- Mencatat dan memverifikasi Payment.
- Melakukan reschedule maksimal dua kali.
- Mencatat check-in, penyelesaian, dan no-show.
- Melihat profil dan riwayat pelanggan.

## 5. Konsep Lapangan

KickTrack membedakan tipe lapangan dan unit lapangan:

- **Tipe lapangan** menentukan kelompok fasilitas dan aturan harga, misalnya Tipe A atau Tipe B.
- **Unit lapangan** adalah lapangan fisik yang memiliki jadwal sendiri, misalnya A1, A2, A3, B1, dan B2.

Contoh: Tipe A memiliki tiga unit dan Tipe B memiliki dua unit. Owner hanya perlu mengatur tarif untuk dua tipe, sedangkan sistem tetap memeriksa ketersediaan kelima unit secara terpisah.

Owner dapat menambah, mengubah, dan menonaktifkan tipe atau unit lapangan. Unit nonaktif tidak menerima booking baru, tetapi riwayat booking tetap tersimpan.

## 6. Kebutuhan Fungsional

### 6.1 Autentikasi

- Owner dan karyawan aktif dapat login dan logout.
- Setiap fungsi dilindungi berdasarkan role.
- Owner dapat membuat, mengubah, dan menonaktifkan akun karyawan.
- Akun nonaktif tidak dapat login, tetapi riwayat tindakannya tetap tersedia.
- Tidak tersedia registrasi publik.

### 6.2 Pelanggan

Data pelanggan meliputi:

- Nama.
- Nomor telepon wajib dan unik setelah dinormalisasi.
- Email dan nama tim opsional.
- Catatan internal.
- Riwayat booking dan pembayaran.
- Statistik kunjungan dan segmen pelanggan.

Nomor seperti `0812-3456-7890`, `6281234567890`, dan `+6281234567890` dikenali sebagai nomor yang sama. Pelanggan yang memiliki riwayat tidak dapat dihapus permanen dan hanya dapat dinonaktifkan.

### 6.3 Jam Operasional dan Sesi

- Owner mengatur jam operasional venue untuk setiap hari.
- Satu sesi selalu berdurasi satu jam dan dimulai pada jam penuh.
- Booking harus dimulai dan selesai pada tanggal yang sama serta di dalam jam operasional.
- Pelanggan dapat memesan satu atau beberapa sesi yang berurutan.
- Seluruh sesi dalam satu booking harus menggunakan tipe, unit, dan tanggal yang sama.

### 6.4 Tarif

Owner membuat aturan tarif dengan atribut:

- Tipe lapangan.
- Satu atau beberapa hari berlaku.
- Jam mulai dan jam selesai.
- Harga per sesi satu jam.

Aturan pada tipe lapangan dan hari yang sama tidak boleh bertumpuk. Setiap sesi yang dipesan harus memiliki tarif.

Contoh tarif Tipe A pada hari kerja:

| Sesi        |    Harga |
| ----------- | -------: |
| 15.00-16.00 | Rp50.000 |
| 16.00-17.00 | Rp75.000 |
| 17.00-18.00 | Rp75.000 |

Booking pukul 15.00-18.00 berisi tiga sesi dan berharga Rp200.000. Harga dihitung server dan rincian harga setiap sesi disimpan pada booking. Perubahan tarif hanya berlaku untuk booking atau reschedule berikutnya.

### 6.5 Pengecekan Ketersediaan

- Karyawan dapat memilih tipe lapangan, tanggal, jam mulai, dan jumlah sesi untuk melihat harga serta ketersediaan.
- Pengecekan awal tidak membuat booking dan tidak mengunci jadwal.
- Untuk booking multi-sesi, satu unit harus tersedia selama seluruh sesi yang dipilih.
- Sistem memilih satu unit yang tersedia dari tipe pilihan dan menampilkannya kepada karyawan.
- Sistem memeriksa ulang seluruh sesi ketika booking atau reschedule disimpan.
- Pemilihan unit dan penyimpanan booking dilakukan secara atomik untuk mencegah double booking.

### 6.6 Pembuatan Booking

Alur pembuatan booking:

1. Karyawan memilih atau membuat pelanggan.
2. Karyawan memilih sumber booking.
3. Karyawan memilih tipe lapangan, tanggal, jam mulai, dan jumlah sesi berurutan.
4. Sistem menampilkan unit yang tersedia, total harga, dan minimal DP.
5. Pelanggan membayar DP di luar aplikasi.
6. Karyawan memastikan uang telah diterima dan memasukkan pembayaran.
7. Sistem memeriksa ulang seluruh sesi.
8. Sistem menyimpan booking sebagai `Booked`, Payment awal, unit terpilih, dan penguncian jadwal dalam satu transaksi basis data.

Jika DP belum diterima, permintaan tidak disimpan sebagai booking. Jika slot sudah tidak tersedia ketika pembayaran akan dicatat, sistem menolak penyimpanan dan karyawan menawarkan jadwal lain.

Setiap booking menyimpan pelanggan, sumber, tipe dan unit lapangan, tanggal, daftar sesi, rincian harga, harga final, persentase dan nominal minimal DP, pembayaran awal, pembuat, dan waktu pembuatan.

### 6.7 Minimal DP

- Owner menentukan minimal DP sebagai persentase dari harga final.
- Nilai awal minimal DP adalah 50%.
- Booking hanya dapat dibuat jika Payment terverifikasi telah mencapai minimal DP.
- Persentase dan nominal minimal DP disimpan pada booking.
- Perubahan konfigurasi DP tidak mengubah booking lama.
- Minimal DP adalah syarat saat booking dibuat, bukan status yang diperiksa ulang setelah Refund atau Void.

### 6.8 Pembayaran

Jenis transaksi pada MVP:

| Jenis     | Fungsi                                              |
| --------- | --------------------------------------------------- |
| `Payment` | Uang yang benar-benar diterima dari pelanggan       |
| `Refund`  | Uang yang benar-benar dikembalikan kepada pelanggan |

Transaksi memiliki status `Pending`, `Verified`, atau `Void`. Status `Void` menonaktifkan catatan yang salah tanpa menghapus riwayat. Hanya transaksi `Verified` yang memengaruhi perhitungan.

- Owner dan karyawan dapat mencatat dan memverifikasi Payment.
- Refund hanya digunakan ketika uang benar-benar dikembalikan, misalnya karena kelebihan pembayaran setelah reschedule.
- Hanya owner yang dapat memverifikasi Refund.
- Transaksi Pending dapat di-void oleh pencatat atau owner.
- Transaksi Verified hanya dapat di-void oleh owner.
- Refund tidak boleh membuat pembayaran bersih menjadi negatif.
- Transaksi yang telah dibuat tidak boleh dihapus permanen.

Perhitungan pembayaran:

```text
Pembayaran bersih = total Payment terverifikasi - total Refund terverifikasi
Sisa tagihan      = harga final - pembayaran bersih
```

Status pembayaran:

| Status          | Kondisi                                                      |
| --------------- | ------------------------------------------------------------ |
| `Unpaid`        | Pembayaran bersih sama dengan nol                            |
| `PartiallyPaid` | Pembayaran bersih lebih dari nol dan kurang dari harga final |
| `Paid`          | Pembayaran bersih sama dengan harga final                    |
| `Overpaid`      | Pembayaran bersih lebih besar dari harga final               |

### 6.9 Status Booking

| Status      | Makna                                          |
| ----------- | ---------------------------------------------- |
| `Booked`    | DP terpenuhi dan seluruh sesi telah dikunci    |
| `CheckedIn` | Pelanggan hadir dan mulai menggunakan lapangan |
| `Completed` | Seluruh sesi selesai digunakan                 |
| `NoShow`    | Pelanggan tidak hadir sampai jadwal berakhir   |

Transisi yang diizinkan:

```text
Booked -> CheckedIn -> Completed
Booked -> NoShow
```

Tidak ada status `Draft` atau `Cancelled`. Jika pelanggan tidak datang, booking menjadi `NoShow`; pembayaran tidak berubah dan jadwal yang sudah lewat tetap tercatat dalam riwayat.

### 6.10 Reschedule

- Hanya booking `Booked` yang dapat di-reschedule.
- Satu booking dapat di-reschedule maksimal dua kali.
- Jadwal baru harus memiliki sesi berurutan, tarif lengkap, dan satu unit yang tersedia.
- Sistem menghitung ulang harga berdasarkan tipe, hari, dan jam baru.
- Pembayaran lama tetap terhubung dengan booking.
- Harga lebih tinggi menghasilkan sisa tagihan.
- Harga lebih rendah dapat menghasilkan kelebihan pembayaran yang diselesaikan melalui Refund terverifikasi.
- Setiap reschedule wajib memiliki alasan dan menyimpan jadwal, unit, harga, pelaku, serta waktu sebelum dan sesudah perubahan.

### 6.11 CRM

Statistik pelanggan menggunakan booking `Completed`:

- Total booking selesai.
- Total pembayaran bersih.
- Booking selesai terakhir.
- Jumlah NoShow.
- Tipe dan unit lapangan favorit.
- Hari dan jam bermain favorit.

Segmen pelanggan dievaluasi berurutan:

1. **Pasif:** tidak memiliki booking `Completed` dalam 30 hari terakhir dan telah terdaftar lebih dari 30 hari.
2. **Loyal:** memiliki minimal lima booking `Completed` dan setidaknya satu selesai dalam 30 hari terakhir.
3. **Aktif:** memiliki dua sampai empat booking `Completed` dan setidaknya satu selesai dalam 30 hari terakhir.
4. **Baru:** pelanggan lainnya yang memiliki nol atau satu booking `Completed`.

### 6.12 Dashboard dan Riwayat

Dashboard owner menampilkan:

- Booking dan penggunaan sesi pada periode terpilih.
- Nilai booking berdasarkan tanggal bermain.
- Payment dan Refund berdasarkan tanggal transaksi.
- Pembayaran bersih dan sisa tagihan.
- Performa tipe dan unit lapangan.
- Pelanggan baru, aktif, loyal, pasif, dan repeat customer.

Sistem menyimpan riwayat perubahan status, reschedule, verifikasi transaksi, Refund, dan Void. Riwayat memuat pelaku, waktu, tindakan, alasan jika diperlukan, serta nilai sebelum dan sesudah perubahan.

## 7. Skenario Utama

### 7.1 Pelanggan Datang Langsung

```text
Karyawan mengecek jadwal dan harga
-> pelanggan membayar DP atau melunasi
-> karyawan memasukkan pelanggan, booking, dan pembayaran
-> sistem memeriksa ulang seluruh sesi
-> booking disimpan sebagai Booked
-> jika langsung bermain: CheckedIn -> Completed
```

### 7.2 WhatsApp dengan DP

```text
Karyawan menyampaikan jadwal, total harga, dan minimal DP
-> pelanggan transfer DP
-> karyawan memastikan uang diterima
-> karyawan memasukkan booking dan pembayaran
-> sistem memeriksa ulang dan menetapkan unit
-> booking disimpan sebagai Booked
```

### 7.3 WhatsApp tanpa DP

```text
Karyawan menyampaikan jadwal, total harga, dan minimal DP
-> pelanggan belum membayar
-> permintaan tidak disimpan
-> slot tidak dikunci
-> jika pelanggan membayar kemudian, jadwal harus diperiksa ulang
```

## 8. User Stories dan Acceptance Criteria

### US-01 Mengecek Jadwal dan Harga

Sebagai karyawan, saya ingin mengecek harga dan ketersediaan tanpa membuat booking agar dapat menjawab permintaan pelanggan.

- Harga dihitung berdasarkan tipe, hari, dan sesi.
- Pengecekan tidak mengunci unit.
- Sistem menampilkan total harga dan minimal DP.

### US-02 Membuat Booking

Sebagai karyawan, saya ingin mencatat pelanggan yang telah membayar DP agar jadwalnya dikunci.

- Booking tidak dapat disimpan sebelum minimal DP terpenuhi.
- Seluruh sesi harus berurutan dan tersedia pada satu unit.
- Sistem memeriksa ulang ketersediaan saat menyimpan.
- Booking langsung berstatus `Booked`.

### US-03 Mengatur Lapangan dan Tarif

Sebagai owner, saya ingin mengelompokkan unit dalam tipe dan mengatur tarif tipe tersebut agar pengelolaan harga tidak berulang.

- Satu tipe dapat memiliki beberapa unit.
- Harga berlaku pada seluruh unit dalam tipe yang sama.
- Tarif dapat berbeda berdasarkan tipe, hari, dan jam.
- Aturan tarif yang bertumpuk ditolak.

### US-04 Melakukan Reschedule

Sebagai karyawan, saya ingin memindahkan booking agar perubahan jadwal dan harga tetap tercatat.

- Hanya booking `Booked` yang dapat dipindahkan.
- Reschedule ketiga ditolak.
- Jadwal baru divalidasi dan dihitung ulang.
- Pembayaran lama serta riwayat perubahan tetap tersedia.

### US-05 Melihat Dashboard

Sebagai owner, saya ingin melihat performa venue dan pelanggan untuk membantu pengambilan keputusan.

- Nilai booking menggunakan tanggal bermain.
- Payment dan Refund menggunakan tanggal transaksi.
- Dashboard menampilkan performa tipe, unit, pembayaran, tagihan, dan segmen pelanggan.

## 9. Indikator Keberhasilan

- Tidak terjadi double booking pada pengujian normal maupun konkurensi.
- Booking tidak dapat dibuat tanpa minimal DP terverifikasi.
- Harga multi-sesi dihitung sesuai tipe, hari, dan jam setiap sesi.
- Satu booking multi-sesi menggunakan satu unit yang tersedia.
- Reschedule ketiga selalu ditolak.
- Pembayaran, tagihan, dan laporan menghasilkan nilai yang konsisten.

## 10. Kebutuhan Nonfungsional

- Kata sandi disimpan menggunakan hashing yang aman.
- Setiap endpoint memvalidasi autentikasi dan role.
- Harga, pembayaran, status, dan ketersediaan divalidasi server.
- Pembuatan booking dan reschedule menggunakan transaksi basis data.
- Zona waktu venue digunakan secara konsisten.
- Aplikasi dapat digunakan pada desktop dan perangkat seluler.
- Status tidak hanya dibedakan menggunakan warna.
- Data sensitif tidak ditulis secara terbuka ke log.
