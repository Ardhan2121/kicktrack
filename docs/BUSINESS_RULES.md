# Business Rules KickTrack

## 1. Tujuan

Dokumen ini memuat aturan bisnis inti KickTrack. Penjelasan produk dan kebutuhan fitur tersedia pada `docs/PRD.md`. Dokumen ini disusun dari implementasi aktual pada `apps/api` dan `packages/contracts`; kode adalah sumber kebenaran.

## 2. Aktor dan Akses

### BR-AUTH-001: Pengguna internal

Hanya owner dan karyawan aktif yang dapat menggunakan aplikasi. Pelanggan tidak memiliki akun. Peran hanya `owner` dan `employee` (`user-role`).

### BR-AUTH-002: Wewenang owner

Owner memiliki seluruh akses karyawan. Endpoint khusus owner: pengelolaan akun karyawan, tipe dan unit lapangan, tarif, penonaktifan/penghapusan pelanggan, dan jam operasional.

### BR-AUTH-003: Riwayat akun

Akun yang memiliki riwayat tindakan tidak boleh dihapus permanen. Akun dapat dinonaktifkan (`isActive`) tanpa menghilangkan identitasnya dari riwayat.

## 3. Pelanggan

### BR-CUST-001: Data wajib

Setiap booking terhubung dengan tepat satu pelanggan yang memiliki nama dan nomor telepon. Pelanggan juga dapat menyimpan nama tim, email, dan catatan.

### BR-CUST-002: Nomor telepon unik

Nomor telepon dinormalisasi ke format kanonis `62...` dan unik di level database. Awalan `0`, `62`, atau `+62` (termasuk dengan spasi/strip) dengan nomor yang sama dianggap sebagai pelanggan yang sama.

### BR-CUST-003: Pelanggan nonaktif

Pelanggan yang memiliki riwayat tidak boleh dihapus permanen. Pelanggan nonaktif tidak dapat digunakan untuk booking baru (server menolak dengan `CUSTOMER_INACTIVE`).

## 4. Tipe dan Unit Lapangan

### BR-FLD-001: Pemisahan tipe dan unit

Tipe lapangan menentukan kelompok fasilitas dan tarif. Unit lapangan adalah lapangan fisik yang memiliki jadwal sendiri.

### BR-FLD-002: Relasi unit

Setiap unit harus terhubung dengan tepat satu tipe. Satu tipe dapat memiliki satu atau beberapa unit.

### BR-FLD-003: Unit aktif

Hanya unit aktif dari tipe aktif yang dapat menerima booking baru. Penonaktifan unit tidak mengubah booking dan riwayat yang sudah ada.

### BR-FLD-004: Jam operasional

Seluruh sesi harus berada dalam jam operasional sesuai hari booking dan selesai pada tanggal yang sama. Booking pada hari yang venue-nya tutup ditolak (`CLOSED`). Slot dengan waktu mulai yang sudah lewat (mengacu jam venue) juga ditolak.

## 5. Sesi dan Ketersediaan

### BR-SLOT-001: Durasi sesi

Satu sesi berdurasi tepat satu jam dan dimulai pada jam penuh. Satu booking terdiri dari 1 sampai 12 sesi berurutan.

### BR-SLOT-002: Multi-sesi

Satu booking dapat memiliki beberapa sesi yang berurutan pada tanggal, tipe, dan unit yang sama.

### BR-SLOT-003: Larangan bentrok

Satu unit tidak boleh memiliki lebih dari satu booking pada sesi yang sama. Database memberlakukan ini lewat unique constraint `(fieldUnitId, date, startTime)` pada `BookingSession`, sehingga dua booking yang lolos pengecekan bersamaan tetap tidak bisa mengunci sesi yang sama (`SLOT_UNAVAILABLE`).

### BR-SLOT-004: Satu unit untuk seluruh sesi

Sistem hanya menerima booking jika menemukan satu unit dari tipe pilihan yang tersedia selama seluruh sesi. Jika klien menentukan unit, unit tersebut harus tersedia; jika tidak, server memilih unit pertama yang tersedia.

### BR-SLOT-005: Sesi yang melepas slot

Sesi milik booking `NoShow` atau `Cancelled` tidak lagi menghalangi slot. Slot tersebut bebas di-rebook.

### BR-SLOT-006: Penyimpanan atomik

Booking, seluruh sesi, transaksi DP awal, dan log aktivitas awal dibuat dalam satu operasi Prisma nested create sehingga atomik: semuanya tersimpan bersama atau semuanya batal. Kode booking dan nomor kwitansi yang bertabrakan dicoba ulang otomatis hingga 5 kali.

## 6. Tarif

### BR-PRICE-001: Dasar tarif

Tarif disimpan sebagai `PricingSlot` per tipe lapangan, hari, dan jam mulai, dengan harga per sesi satu jam. Tarif berlaku untuk seluruh unit dalam tipe tersebut.

### BR-PRICE-002: Larangan overlap

Database memberlakukan unique constraint `(fieldTypeId, day, startTime)`, sehingga hanya ada satu tarif untuk setiap jam mulai pada tipe dan hari yang sama; rentang tarif tidak mungkin bertumpuk.

### BR-PRICE-003: Kelengkapan tarif

Setiap sesi yang dipilih harus memiliki tepat satu tarif. Ketersediaan ditolak dengan alasan `Tarif untuk salah satu sesi belum diatur.` dan pembuatan booking gagal dengan `TARIFF_NOT_FOUND`/`SLOT_UNAVAILABLE`.

### BR-PRICE-004: Total harga

Harga final adalah jumlah harga seluruh sesi dalam booking.

### BR-PRICE-005: Perhitungan server

Harga dihitung oleh server dari tarif yang tersimpan. Nilai harga dari browser bukan sumber kebenaran.

### BR-PRICE-006: Snapshot harga

Booking menyimpan harga final, minimal DP, dan rincian harga setiap sesi. Perubahan tarif tidak mengubah booking lama secara otomatis.

## 7. Booking dan DP

### BR-BOOK-001: Tidak ada Draft

Permintaan pelanggan yang belum membayar DP tidak disimpan sebagai booking dan tidak mengunci sesi.

### BR-BOOK-002: Sumber booking

Setiap booking menyimpan sumber berupa `whatsapp`, `phone`, `social-media`, `walk-in`, atau `other`.

### BR-BOOK-003: Syarat booking

Booking hanya dapat dibuat jika pembayaran awal memenuhi minimal DP dan seluruh sesi masih tersedia. Pembayaran nol ditolak (`INSUFFICIENT_DOWN_PAYMENT`) dan pembayaran melebihi harga final ditolak (`PAYMENT_EXCEEDS_TOTAL`), sehingga booking baru selalu berstatus pembayaran `PartiallyPaid` atau `Paid`.

### BR-BOOK-004: Status awal

Booking yang berhasil dibuat langsung berstatus `Booked`.

### BR-DP-001: Konfigurasi DP

Minimal DP ditentukan owner sebagai persentase harga final. Nilai awal adalah 50%. Nominal minimal DP dihitung server dengan pembulatan ke atas (`ceil`).

### BR-DP-002: Snapshot DP

Persentase dan nominal minimal DP disimpan pada booking. Perubahan konfigurasi hanya berlaku untuk booking berikutnya.

### BR-DP-003: DP saat konfirmasi

Minimal DP merupakan syarat ketika booking dibuat.

### BR-BOOK-005: Batas waktu pembayaran (auto-release)

Tidak ada peringatan jatuh tempo pembayaran pada UI. Sebagai gantinya, cron auto-release (lihat Bagian 10) membatalkan booking `Booked` yang tidak dilunasi sampai sesinya berakhir; DP terhangus dan slot dilepas.

## 8. Pembayaran

### BR-PAY-001: Jenis transaksi

Jenis transaksi hanya `Payment`, yaitu uang yang benar-benar diterima dari pelanggan. Tidak ada jenis transaksi lain.

### BR-PAY-002: Status transaksi

Setiap Payment yang dicatat karyawan langsung berstatus `Verified` (server mengisi `verifiedBy` dengan pencatat), karena karyawan wajib memastikan uang sudah diterima sebelum mencatat. Kontrak juga mengenal status `Void`, tetapi alur void transaksi belum diimplementasikan pada MVP.

### BR-PAY-003: Payment tambahan

Pelunasan dapat dicatat owner maupun karyawan selama booking belum `Completed`, `NoShow`, atau `Cancelled`. Pembayaran nol, pembayaran saat booking sudah lunas, dan pembayaran melebihi sisa tagihan ditolak server (`PAYMENT_EXCEEDS_TOTAL`).

### BR-PAY-004: Refund

Refund tidak tersedia pada MVP saat ini.

### BR-PAY-005: Pembayaran bersih

```text
Pembayaran bersih = jumlah nominal seluruh transaksi Payment terverifikasi
```

### BR-PAY-006: Sisa tagihan

```text
Sisa tagihan = harga final - pembayaran bersih
```

### BR-PAY-007: Status pembayaran

| Status          | Kondisi                         |
| --------------- | ------------------------------- |
| `PartiallyPaid` | pembayaran bersih < harga final |
| `Paid`          | pembayaran bersih = harga final |

Status pembayaran dihitung sistem dan tidak dapat dipilih manual. Status `Unpaid` tidak mungkin terjadi karena booking tanpa DP ditolak, dan status `Overpaid` tidak mungkin terjadi karena pembayaran melebihi sisa tagihan ditolak. Booking yang dilepas (`NoShow`/`Cancelled`) ditampilkan sebagai `WrittenOff`: DP terhangus dan sisa tagihan dihapus.

## 9. Status Booking

### BR-STS-001: Daftar status

Status booking adalah `Booked`, `CheckedIn`, `Completed`, `NoShow`, dan `Cancelled`.

### BR-STS-002: Transisi

Transisi yang diizinkan hanya:

```text
Booked -> CheckedIn -> Completed
Booked -> NoShow
Booked -> Cancelled
```

`Completed`, `NoShow`, dan `Cancelled` adalah status akhir. Transisi lain ditolak dengan `INVALID_STATUS_TRANSITION`.

### BR-STS-003: Syarat lunas

Check-in dan penyelesaian hanya diizinkan jika sisa tagihan nol. Jika masih ada sisa, server menolak dengan `OUTSTANDING_PAYMENT_REQUIRED`.

### BR-STS-004: Gerbang tanggal booking

Check-in dan penandaan `NoShow` hanya boleh dieksekusi pada tanggal booking itu sendiri, mengacu jam venue (zona waktu dari pengaturan venue). Di luar tanggal itu server menolak dengan `BOOKING_NOT_TODAY`.

### BR-STS-005: Gerbang waktu sesi

Check-in dan penandaan `NoShow` hanya valid setelah jam mulai sesi tercapai. Jika sesi belum mulai, server menolak dengan `SESSION_NOT_STARTED`. Batas akhir sengaja tidak disegel: pada hari yang sama staf masih dapat mengoreksi keterlambatan (misal lupa check-in) kapan pun setelah sesi dimulai.

### BR-STS-006: Pembatalan dan DP hangus

Booking hanya dapat dibatalkan selama berstatus `Booked` (oleh owner maupun karyawan). Saat dibatalkan atau ditandai `NoShow`, DP yang telah dibayar hangus dan sisa tagihan dihapus; pembayaran tidak direfund dan tidak ada transaksi baru.

### BR-STS-007: Pelepasan slot

Saat status berubah menjadi `NoShow` atau `Cancelled`, seluruh sesi booking dihapus sehingga jam yang sama langsung bisa di-rebook. Booking tetap menyimpan snapshot jam sesi pertama-terakhir (`startTime`/`endTime`) agar riwayat tetap terbaca; tampilan menampilkan rentang snapshot tersebut dengan harga total bila sesi sudah kosong.

### BR-STS-008: Riwayat sesi

Booking yang telah `Completed` tetap tercatat pada unit dan sesi yang digunakan.

### BR-STS-009: Perubahan manual

Karyawan mencatat `CheckedIn`, `Completed`, dan `NoShow` melalui UI. Selain otomatisasi cron (Bagian 10: auto-release, auto no-show, dan auto complete), sistem tidak mengubah status otomatis berdasarkan waktu.

## 10. Otomatisasi Status (Cron)

### BR-RLS-001: Jadwal cron

Cron berjalan setiap 15 menit (`*/15 * * * *`) melalui `@nestjs/schedule`, untuk auto-release (BR-RLS-002), auto no-show (BR-ANS-001), dan auto complete (BR-ANC-001).

### BR-RLS-002: Kriteria auto-release

Booking dibatalkan otomatis jika memenuhi semuanya:

1. Status masih `Booked`.
2. Seluruh sesinya sudah lewat: tanggal booking sebelum hari ini (jam venue), atau hari ini dengan jam selesai booking <= jam sekarang.
3. Masih memiliki sisa tagihan (belum lunas).

Booking yang lunas tidak dibatalkan oleh cron ini; apabila lewat harinya tanpa check-in, ia diserahkan ke auto no-show (BR-ANS-001).

### BR-RLS-003: Efek auto-release

Booking menjadi `Cancelled`, seluruh sesi dihapus (slot dilepas), dan log aktivitas "Dibatalkan otomatis" dibuat dengan alasan `AUTO_RELEASE` dan aktor bernama "Sistem" (memakai owner pertama sebagai pemilik catatan). Guard status pada `updateMany` mencegah dobel-cancel jika operator keburukan membatalkan manual lebih dulu.

### BR-ANS-001: Kriteria auto no-show

Booking lunas yang tidak pernah check-in (pelanggan tidak datang) ditandai `NoShow` otomatis jika memenuhi semuanya:

1. Status masih `Booked`.
2. Tanggal booking sudah lewat: sebelum hari ini menurut jam venue. Booking yang sesinya baru selesai di hari yang sama sengaja tidak disentuh sampai tanggalnya berganti, sehingga pelanggan yang datang terlambat masih dapat di-check-in staf pada hari booking.
3. Lunas (tidak ada sisa tagihan); booking dengan sisa tagihan adalah ranah auto-release (BR-RLS-002).

### BR-ANS-002: Efek auto no-show

Sama seperti penandaan `NoShow` manual (BR-STS-006, BR-STS-007): seluruh sesi dihapus sehingga slot langsung bisa di-rebook, DP dianggap hangus tanpa refund, dan log aktivitas "Ditandai absen otomatis" dibuat dengan alasan `AUTO_NO_SHOW` dan aktor bernama "Sistem". Guard status pada `updateMany` mencegah dobel-absen jika operator keburukan menandai manual lebih dulu.

### BR-ANC-001: Auto complete

Booking berstatus `CheckedIn` (pelanggan sudah bermain) yang tanggal bookingnya sudah lewat (jam venue) dan lunas diselesaikan otomatis menjadi `Completed`: sesi dipertahankan agar riwayat kunjungan tetap utuh (BR-STS-008), dan log aktivitas "Diselesaikan otomatis" dibuat dengan alasan `AUTO_COMPLETE` dan aktor "Sistem". Booking dengan sisa tagihan tidak disentuh dan tetap diserahkan ke operator.

## 11. CRM dan Laporan

### BR-CRM-001: Kunjungan berhasil

Hanya booking `Completed` yang dihitung sebagai kunjungan berhasil dan repeat booking.

### BR-CRM-002: Segmen pelanggan

Segmentasi dievaluasi berurutan:

1. `Pasif`: tidak memiliki booking Completed dalam 30 hari terakhir dan telah terdaftar lebih dari 30 hari.
2. `Loyal`: minimal lima booking Completed dan setidaknya satu selesai dalam 30 hari terakhir.
3. `Aktif`: dua sampai empat booking Completed dan setidaknya satu selesai dalam 30 hari terakhir.
4. `Baru`: pelanggan lainnya dengan nol atau satu booking Completed.

Evaluasi pakai UTC untuk jendela 30 hari.

### BR-CRM-003: Repeat customer

Pelanggan disebut repeat customer jika memiliki sedikitnya dua booking `Completed`.

### BR-RPT-001: Periode nilai booking

Nilai booking dan performa lapangan dikelompokkan berdasarkan tanggal bermain.

### BR-RPT-002: Periode transaksi

Payment dikelompokkan berdasarkan tanggal transaksi.

### BR-RPT-003: Sisa tagihan laporan

Sisa tagihan laporan adalah jumlah sisa tagihan positif dari booking yang belum lunas. Sisa tagihan booking `NoShow` dan `Cancelled` dihapus (DP hangus), sehingga tidak dihitung sebagai piutang.

## 12. Header Booking (UI Admin)

### BR-UI-001: Hierarki alert tiga tingkat

Header detail booking menampilkan alert dengan prioritas dari atas ke bawah:

1. **Booking dilepas** (`Cancelled`/`NoShow`): alert "Booking dibatalkan"/"Pelanggan absen" dengan keterangan DP terhangus, sisa tagihan dihapus, dan slot sudah dilepas. Alert ini menggantikan alert sisa tagihan.
2. **Sisa tagihan**: ditampilkan jika masih ada sisa dan booking belum dilepas. Varian `destructive` (menegaskan pelunasan penuh dibutuhkan untuk lanjut ke status berikutnya) jika sisa tagihan menghalangi transisi status; varian netral jika hanya informasi.
3. **Gerbang waktu**: ditampilkan untuk aksi check-in/absen — "hanya bisa dibuka pada tanggal booking" di luar tanggal booking, atau "dibuka pukul {jam mulai}" jika sesi belum dimulai pada hari booking.

Tombol Masuk dan Absen juga dinonaktifkan sesuai gerbang tanggal dan gerbang waktu yang sama (divalidasi ulang di API).

## 13. Riwayat

### BR-HIST-001: Aktivitas wajib dicatat

Pembuatan booking, pencatatan pelunasan, perubahan status, dan pembatalan otomatis wajib masuk riwayat aktivitas.

### BR-HIST-002: Data riwayat

Riwayat menyimpan judul, deskripsi, pelaku (nama), waktu, serta nilai sebelum dan sesudah perubahan status/pembayaran.

### BR-HIST-003: Riwayat tetap

Riwayat, booking, dan transaksi yang telah dibuat tidak boleh dihapus melalui alur operasional biasa.

## 14. Fitur yang DITUNDA

> Bagian ini mencatat fitur yang belum diimplementasikan dan belum berlaku untuk MVP saat ini.

### BR-DFR-001: Reschedule

Booking tidak dapat dipindahkan jadwal. Tidak ada aturan perubahan harga atau jadwal setelah booking dibuat.

### BR-DFR-002: Refund

Tidak ada refund uang. DP hangus hanya melalui pembatalan atau auto-release (BR-STS-006, BR-RLS-002).

### BR-DFR-003: Void transaksi

Tidak ada alur void transaksi. Kesalahan pencatatan tidak dapat dibatalkan lewat UI maupun API pada MVP ini.
