# Product Requirements Document: KickTrack

## 1. Ringkasan Produk

KickTrack adalah aplikasi web internal untuk mengelola pelanggan, lapangan, jadwal, booking, pembayaran, dan laporan venue olahraga. Aplikasi digunakan oleh owner dan karyawan; pelanggan tetap memesan melalui WhatsApp, telepon, media sosial, atau datang langsung.

KickTrack tidak menahan slot berdasarkan percakapan atau permintaan pelanggan. Booking baru dicatat setelah uang muka (DP) benar-benar diterima dan dipastikan oleh karyawan. Setelah seluruh sesi dipastikan tersedia, booking langsung disimpan sebagai `Booked`.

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
- Melepas otomatis slot booking yang tidak dilunasi agar bisa dijual ulang.
- Membantu owner memantau operasional, pendapatan, tagihan, dan pelanggan.

## 3. Batasan MVP

- Tidak ada akun atau portal pelanggan.
- Tidak ada booking mandiri oleh pelanggan.
- Tidak ada payment gateway; pembayaran terjadi di luar aplikasi.
- Tidak ada Draft atau penahanan slot sementara.
- Tidak ada reschedule (ditunda, lihat bagian 6.11).
- Void transaksi belum diimplementasikan; skema dan kontraknya sudah disiapkan tetapi belum ada endpoint maupun antarmuka.
- Tidak ada promo, voucher, membership, atau harga coret.
- Tidak ada booking lintas tanggal; satu booking maksimal dua belas sesi berurutan.
- Tidak ada multi-venue, ekspor laporan, atau notifikasi otomatis.

## 4. Pengguna dan Hak Akses

### 4.1 Owner

Owner memiliki seluruh akses karyawan serta dapat:

- Mengelola akun karyawan (membuat, mengubah, dan menonaktifkan).
- Mengelola tipe dan unit lapangan.
- Mengatur jam operasional, zona waktu, tarif, dan persentase minimal DP.
- Melihat dashboard dan laporan bisnis.

### 4.2 Karyawan

Karyawan dapat:

- Mengelola pelanggan.
- Mengecek harga dan ketersediaan tanpa membuat booking.
- Membuat booking setelah DP diterima.
- Mencatat Payment setelah uang dipastikan diterima.
- Mencatat check-in, penyelesaian, no-show, dan pembatalan booking.
- Melihat profil dan riwayat pelanggan.
- Mengubah kata sandi akunnya sendiri.

## 5. Konsep Lapangan

KickTrack membedakan tipe lapangan dan unit lapangan:

- **Tipe lapangan** menentukan kelompok fasilitas dan aturan harga, misalnya Tipe A atau Tipe B.
- **Unit lapangan** adalah lapangan fisik yang memiliki jadwal sendiri, misalnya A1, A2, A3, B1, dan B2.

Contoh: Tipe A memiliki tiga unit dan Tipe B memiliki dua unit. Owner hanya perlu mengatur tarif untuk dua tipe, sedangkan sistem tetap memeriksa ketersediaan kelima unit secara terpisah.

Owner dapat menambah, mengubah, dan menonaktifkan tipe atau unit lapangan. Unit nonaktif tidak menerima booking baru, tetapi riwayat booking tetap tersimpan.

## 6. Kebutuhan Fungsional

### 6.1 Autentikasi

- Owner dan karyawan aktif dapat login dan logout.
- Sesi menggunakan JWT dengan refresh token; akun nonaktif ditolak saat login dan saat refresh.
- Setiap endpoint memvalidasi autentikasi dan role.
- Owner dapat membuat, mengubah, dan menonaktifkan akun karyawan; karyawan baru selalu berrole karyawan.
- Semua pengguna dapat mengubah kata sandinya sendiri (kata sandi lama wajib diisi, kata sandi baru minimal delapan karakter).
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

Nomor seperti `0812-3456-7890`, `6281234567890`, dan `+6281234567890` dikenali sebagai nomor yang sama karena disimpan dalam bentuk `62...`. Pelanggan tidak dapat dihapus sama sekali; pelanggan dengan booking hanya dapat dinonaktifkan, dan pelanggan nonaktif tidak dapat membuat booking baru.

### 6.3 Jam Operasional dan Sesi

- Owner mengatur jam operasional venue untuk tujuh hari (buka/tutup dan jam buka-tutup), serta zona waktu venue.
- Satu sesi selalu berdurasi satu jam dan dimulai pada jam penuh, mengikuti grid slot tarif.
- Booking harus dimulai dan selesai pada tanggal yang sama serta di dalam jam operasional.
- Jam mulai yang sudah lewat pada hari yang sama tidak dapat dipesan.
- Pelanggan dapat memesan satu sampai dua belas sesi yang berurutan.
- Seluruh sesi dalam satu booking harus menggunakan tipe, unit, dan tanggal yang sama.

### 6.4 Tarif

Owner membuat tarif sebagai grid slot dengan atribut:

- Tipe lapangan.
- Satu hari berlaku.
- Jam mulai (jam penuh).
- Harga per sesi satu jam.

Setiap kombinasi tipe, hari, dan jam mulai bersifat unik; harga slot diisi atau diperbarui lewat upsert, bukan rentang yang bisa bertumpuk. Setiap slot tarif harus berada di dalam jam operasional hari tersebut. Setiap sesi yang dipesan wajib memiliki tarif pada jam mulainya.

Contoh tarif Tipe A pada hari kerja:

| Sesi        |    Harga |
| ----------- | -------: |
| 15.00-16.00 | Rp50.000 |
| 16.00-17.00 | Rp75.000 |
| 17.00-18.00 | Rp75.000 |

Booking pukul 15.00-18.00 berisi tiga sesi dan berharga Rp200.000. Harga dihitung server dan rincian harga setiap sesi disimpan pada booking. Perubahan tarif hanya berlaku untuk booking berikutnya.

### 6.5 Pengecekan Ketersediaan

- Karyawan dapat memilih tipe lapangan, tanggal, jam mulai, dan jumlah sesi untuk melihat harga serta ketersediaan.
- Pengecekan awal tidak membuat booking dan tidak mengunci jadwal.
- Untuk booking multi-sesi, satu unit harus tersedia selama seluruh sesi yang dipilih.
- Sistem menampilkan daftar seluruh unit yang tersedia; karyawan dapat memilih unit tertentu atau membiarkan sistem memilih unit pertama yang bebas.
- Booking dengan status `NoShow` atau `Cancelled` tidak lagi menghalangi slotnya.
- Sistem menolak tanggal atau jam yang sudah lewat, hari tutup, sesi di luar jam operasional, dan sesi tanpa tarif, lengkap dengan alasannya.
- Sistem memeriksa ulang seluruh sesi ketika booking disimpan; pemesanan slot dilindungi constraint unik di basis data untuk mencegah double booking.

### 6.6 Pembuatan Booking

Alur pembuatan booking di halaman jadwal:

1. Karyawan memilih tanggal dan mengklik slot pada grid jadwal, lalu menarik ke slot tujuan; jumlah sesi dihitung dari slot bebas yang berurutan (maksimal dua belas) dan tidak bisa melewati booking yang menghalangi.
2. Sistem membuka form booking berisi ringkasan unit, tipe, jam, dan jumlah sesi yang terkunci dari grid.
3. Karyawan memilih pelanggan melalui picker (pencarian nama atau nomor telepon) atau membuat pelanggan baru langsung dari form.
4. Karyawan memilih sumber booking.
5. Sistem menampilkan total harga dan minimal DP melalui pengecekan ketersediaan; nominal DP terisi otomatis dengan nilai minimal.
6. Pelanggan membayar DP di luar aplikasi.
7. Karyawan memastikan uang telah diterima dan mengisi pembayaran awal.
8. Sistem memeriksa ulang seluruh sesi dan menyimpan booking sebagai `Booked`, Payment awal, unit terpilih, dan penguncian jadwal dalam satu transaksi basis data.

Jika DP belum mencapai minimal, permintaan tidak disimpan sebagai booking. Jika slot sudah tidak tersedia ketika booking disimpan, sistem menolak penyimpanan dan karyawan menawarkan jadwal lain.

Setiap booking menyimpan kode booking, pelanggan, sumber, tipe dan unit lapangan, tanggal, snapshot jam sesi pertama-terakhir, daftar sesi beserta rincian harga, harga final, persentase dan nominal minimal DP, pembayaran awal, pembuat, dan waktu pembuatan.

### 6.7 Minimal DP

- Owner menentukan minimal DP sebagai persentase dari harga final.
- Nilai awal minimal DP adalah 50%.
- Booking hanya dapat dibuat jika pembayaran awal telah mencapai minimal DP.
- Pembayaran nol ditolak dan pembayaran melebihi harga final ditolak, sehingga booking baru selalu `PartiallyPaid` atau `Paid`.
- Persentase dan nominal minimal DP disimpan pada booking.
- Perubahan konfigurasi DP tidak mengubah booking lama.
- Minimal DP adalah syarat saat booking dibuat, bukan status yang diperiksa ulang setelahnya.

### 6.8 Pembayaran

Jenis transaksi pada MVP hanya `Payment`, yaitu uang yang benar-benar diterima dari pelanggan. Pencatatan oleh karyawan langsung dianggap terverifikasi karena karyawan wajib memastikan uang sudah diterima sebelum mencatat. Setiap transaksi memiliki nomor kwitansi unik.

- Owner dan karyawan dapat mencatat Payment tambahan untuk booking yang masih `Booked` atau `CheckedIn`.
- Booking yang sudah `Completed`, `NoShow`, atau `Cancelled` tidak menerima pembayaran baru.
- Pembayaran tidak boleh melebihi sisa tagihan.
- Transaksi tidak dapat dihapus.
- Void transaksi (owner, dengan alasan wajib) ditunda dan belum tersedia; perhitungan saat ini hanya menghitung transaksi berstatus `Verified`.

Perhitungan pembayaran:

```text
Pembayaran bersih = total Payment Verified
Sisa tagihan      = harga final - pembayaran bersih
```

Status pembayaran (dihitung sistem, hanya dua):

| Status          | Kondisi                                   |
| --------------- | ----------------------------------------- |
| `PartiallyPaid` | Pembayaran bersih kurang dari harga final |
| `Paid`          | Pembayaran bersih sama dengan harga final |

### 6.9 Status Booking

| Status      | Makna                                                       |
| ----------- | ----------------------------------------------------------- |
| `Booked`    | DP terpenuhi dan seluruh sesi telah dikunci                 |
| `CheckedIn` | Pelanggan hadir dan mulai menggunakan lapangan              |
| `Completed` | Seluruh sesi selesai digunakan                              |
| `NoShow`    | Pelanggan tidak hadir; slot dilepas dan DP hangus           |
| `Cancelled` | Booking dibatalkan; slot dilepas dan DP hangus              |

Transisi yang diizinkan:

```text
Booked -> CheckedIn -> Completed
Booked -> NoShow
Booked -> Cancelled
```

Aturan tambahan:

- `CheckedIn` dan `Completed` hanya boleh jika sisa tagihan nol; jika masih ada sisa, permintaan ditolak.
- `CheckedIn` dan `NoShow` hanya boleh dieksekusi pada tanggal booking itu sendiri (zona waktu venue) dan hanya setelah jam mulai sesi pertama. Sebelum jam mulai, sistem menolak dengan alasan sesi belum dimulai; sisi akhir sengaja bebas agar karyawan masih bisa menandai no-show ketika lupa mencatat.
- `NoShow` dan `Cancelled` melepas slot: seluruh sesi booking dihapus sehingga jam yang sama dapat dipesan ulang. DP yang sudah dibayar dianggap hangus dan sisa tagihan dihapus dari laporan, sedangkan snapshot jam dan riwayat pembayaran tetap tersimpan.
- Setiap perubahan status tercatat di riwayat aktivitas booking beserta pelaku, waktu, dan nilai sebelum-sesudah.

### 6.10 Auto-Release Booking Kadaluarsa

Sistem menjalankan cron setiap lima belas menit untuk melepas slot yang tidak dilunasi:

- Kandidat adalah booking `Booked` yang seluruh sesinya sudah lewat (tanggal sudah berlalu, atau hari ini dengan jam selesai sudah tercapai) dan masih memiliki sisa tagihan.
- Booking lunas tidak disentuh; operator yang menentukan `CheckedIn` atau `NoShow`.
- Booking kandidat diubah menjadi `Cancelled`: DP hangus, sesi dihapus sehingga slot bebas, dan sisa tagihan hilang dari perhitungan.
- Proses menggunakan guard status sehingga tidak dobel-membatalkan booking yang baru saja diproses operator.
- Setiap pelepasan tercatat di riwayat aktivitas dengan pelaku "Sistem" dan alasan `AUTO_RELEASE`.

### 6.11 Reschedule (DITUNDA)

> Bagian ini DITUNDA dan tidak berlaku untuk MVP saat ini. Poin-poin di bawah disimpan sebagai referensi dan belum diimplementasikan.

- Hanya booking `Booked` yang dapat di-reschedule.
- Satu booking dapat di-reschedule maksimal dua kali.
- Jadwal baru harus memiliki sesi berurutan, tarif lengkap, dan satu unit yang tersedia.
- Sistem menghitung ulang harga berdasarkan tipe, hari, dan jam baru.
- Pembayaran lama tetap terhubung dengan booking.
- Harga lebih tinggi menghasilkan sisa tagihan.
- Harga lebih rendah tidak relevan selama reschedule ditunda (kelebihan bayar selalu ditolak).
- Setiap reschedule wajib memiliki alasan dan menyimpan jadwal, unit, harga, pelaku, serta waktu sebelum dan sesudah perubahan.

### 6.12 CRM

Statistik pelanggan menggunakan booking `Completed`:

- Total booking selesai.
- Total pembayaran bersih.
- Booking selesai terakhir.
- Jumlah NoShow.
- Tipe dan unit lapangan favorit.
- Hari dan jam bermain favorit.

Jika pelanggan belum punya booking selesai, preferensi dihitung dari seluruh bookingnya. Segmen pelanggan dievaluasi berurutan:

1. **Pasif:** tidak memiliki booking `Completed` dalam 30 hari terakhir dan telah terdaftar lebih dari 30 hari.
2. **Loyal:** memiliki minimal lima booking `Completed` dan setidaknya satu selesai dalam 30 hari terakhir.
3. **Aktif:** memiliki dua sampai empat booking `Completed` dan setidaknya satu selesai dalam 30 hari terakhir.
4. **Baru:** pelanggan lainnya yang memiliki nol atau satu booking `Completed`.

### 6.13 Dashboard, Laporan, dan Riwayat

Dashboard menampilkan data satu tanggal (mengikuti zona waktu venue):

- Ringkasan hari ini: jumlah booking, jumlah yang akan bermain, pembayaran bersih hari ini, okupansi, serta sisa tagihan booking aktif (no-show dan dibatalkan dikecualikan).
- Linimasa per unit dari jam buka sampai jam tutup dengan rentang sesi yang digabung per booking.
- Daftar tagihan tertunda untuk booking yang masih harus dilunasi.
- Booking berikutnya (next up).
- Angka statistik ditampilkan dengan animasi angka berjalan (counting number).

Laporan untuk rentang tanggal (tanggal mulai dan akhir):

- Nilai booking berdasarkan tanggal bermain dan Payment berdasarkan tanggal transaksi, beserta jumlahnya.
- Sisa tagihan beserta daftar booking yang masih menunggak.
- Okupansi rata-rata dan tren harian nilai booking versus payment.
- Performa per unit lapangan: jumlah booking, sesi, okupansi, dan pendapatan.
- Segmen pelanggan, jumlah pelanggan, repeat customer, dan tiga pelanggan teratas.

Sistem menyimpan riwayat aktivitas per booking: dibuat, pembayaran, perubahan status, dan pelepasan otomatis. Riwayat memuat pelaku, waktu, judul, deskripsi, alasan jika ada, serta nilai sebelum dan sesudah perubahan.

## 7. Skenario Utama

### 7.1 Pelanggan Datang Langsung

```text
Karyawan mengklik slot pada grid jadwal dan menarik sesuai durasi
-> pelanggan membayar DP atau melunasi
-> karyawan memilih/membuat pelanggan dan mengisi booking serta pembayaran
-> sistem memeriksa ulang seluruh sesi
-> booking disimpan sebagai Booked
-> jika langsung bermain: CheckedIn -> Completed
```

### 7.2 WhatsApp dengan DP

```text
Karyawan menyampaikan jadwal, total harga, dan minimal DP
-> pelanggan transfer DP
-> karyawan memastikan uang diterima
-> karyawan mengisi form booking (pelanggan, sumber, pembayaran awal)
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

### 7.4 Pembatalan dan Tidak Dilunasi

```text
Pelanggan membatalkan sebelum bermain
-> karyawan menandai Cancelled dari detail booking
-> slot dilepas, DP hangus, sisa tagihan dihapus
atau
-> pelanggan tidak pernah melunasi sampai sesi berakhir
-> cron auto-release membatalkan booking (maksimal 15 menit kemudian)
-> slot dilepas, DP hangus, riwayat tercatat sebagai "Sistem"
```

## 8. User Stories dan Acceptance Criteria

### US-01 Mengecek Jadwal dan Harga

Sebagai karyawan, saya ingin mengecek harga dan ketersediaan tanpa membuat booking agar dapat menjawab permintaan pelanggan.

- Harga dihitung berdasarkan tipe, hari, dan sesi.
- Pengecekan tidak mengunci unit.
- Sistem menampilkan total harga, minimal DP, dan daftar unit yang tersedia.
- Waktu yang sudah lewat, hari tutup, dan sesi tanpa tarif ditolak dengan alasan.

### US-02 Membuat Booking

Sebagai karyawan, saya ingin mencatat pelanggan yang telah membayar DP agar jadwalnya dikunci.

- Durasi dipilih langsung dari grid jadwal dan hanya membentang slot bebas yang berurutan.
- Booking tidak dapat disimpan sebelum minimal DP terpenuhi; pembayaran nol dan pembayaran melebihi harga final ditolak.
- Seluruh sesi harus berurutan dan tersedia pada satu unit.
- Sistem memeriksa ulang ketersediaan saat menyimpan.
- Booking langsung berstatus `Booked`.

### US-03 Membatalkan Booking dan Melepas Slot

Sebagai karyawan, saya ingin membatalkan booking agar slotnya bisa dijual ulang.

- Hanya booking `Booked` yang dapat dibatalkan.
- Slot langsung dilepas dan dapat dipesan ulang.
- DP terhangus dan sisa tagihan dihapus dari perhitungan, tetapi riwayatnya tetap tersimpan.
- Booking lunas yang sesinya sudah lewat tidak dibatalkan otomatis.

### US-04 Mengatur Lapangan dan Tarif

Sebagai owner, saya ingin mengelompokkan unit dalam tipe dan mengatur tarif tipe tersebut agar pengelolaan harga tidak berulang.

- Satu tipe dapat memiliki beberapa unit.
- Harga berlaku pada seluruh unit dalam tipe yang sama.
- Tarif diatur per slot tipe, hari, dan jam mulai, dan harus berada dalam jam operasional.
- Harga slot yang sama diperbarui lewat upsert, bukan duplikat.

### US-05 Melihat Dashboard dan Laporan

Sebagai owner, saya ingin melihat performa venue dan pelanggan untuk membantu pengambilan keputusan.

- Dashboard menampilkan ringkasan satu tanggal: booking, pembayaran, okupansi, tagihan tertunda, dan booking berikutnya.
- Laporan rentang menampilkan nilai booking berdasarkan tanggal bermain dan Payment berdasarkan tanggal transaksi.
- Laporan menampilkan performa unit, segmen pelanggan, repeat customer, pelanggan teratas, dan daftar tagihan menunggak.

## 9. Indikator Keberhasilan

- Tidak terjadi double booking pada pengujian normal maupun konkurensi.
- Booking tidak dapat dibuat tanpa minimal DP.
- Harga multi-sesi dihitung sesuai tipe, hari, dan jam setiap sesi.
- Satu booking multi-sesi menggunakan satu unit yang tersedia.
- Booking dengan pembayaran nol atau melebihi total selalu ditolak.
- Booking tidak dilunasi melepas slot otomatis paling lambat lima belas menit setelah sesi berakhir.
- Pembayaran, tagihan, dan laporan menghasilkan nilai yang konsisten.

## 10. Kebutuhan Nonfungsional

- Kata sandi disimpan menggunakan hashing yang aman.
- Setiap endpoint memvalidasi autentikasi dan role.
- Harga, pembayaran, status, dan ketersediaan divalidasi server.
- Pembuatan booking menggunakan transaksi basis data.
- Zona waktu venue digunakan secara konsisten untuk jam operasional, gating status, dan auto-release.
- Aplikasi dapat digunakan pada desktop dan perangkat seluler.
- Status tidak hanya dibedakan menggunakan warna.
- Data sensitif tidak ditulis secara terbuka ke log.
