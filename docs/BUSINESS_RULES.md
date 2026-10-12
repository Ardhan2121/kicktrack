# Business Rules KickTrack

## 1. Tujuan

Dokumen ini memuat aturan bisnis inti KickTrack. Penjelasan produk dan kebutuhan fitur tersedia pada `docs/PRD.md`.

## 2. Aktor dan Akses

### BR-AUTH-001: Pengguna internal

Hanya owner dan karyawan aktif yang dapat menggunakan aplikasi. Pelanggan tidak memiliki akun.

### BR-AUTH-002: Wewenang owner

Owner memiliki seluruh akses karyawan serta dapat mengelola akun, tipe dan unit lapangan, jam operasional, tarif, minimal DP, Void transaksi, dashboard, dan laporan.

### BR-AUTH-003: Riwayat akun

Akun yang memiliki riwayat tindakan tidak boleh dihapus permanen. Akun dapat dinonaktifkan tanpa menghilangkan identitasnya dari riwayat.

## 3. Pelanggan

### BR-CUST-001: Data wajib

Setiap booking terhubung dengan tepat satu pelanggan yang memiliki nama dan nomor telepon.

### BR-CUST-002: Nomor telepon unik

Nomor telepon harus dinormalisasi ke format `62...` dan unik. Awalan `0`, `62`, atau `+62` dengan nomor yang sama dianggap sebagai pelanggan yang sama.

### BR-CUST-003: Pelanggan nonaktif

Pelanggan yang memiliki riwayat tidak boleh dihapus permanen. Pelanggan nonaktif tidak dapat digunakan untuk booking baru.

## 4. Tipe dan Unit Lapangan

### BR-FLD-001: Pemisahan tipe dan unit

Tipe lapangan menentukan kelompok fasilitas dan tarif. Unit lapangan adalah lapangan fisik yang memiliki jadwal sendiri.

### BR-FLD-002: Relasi unit

Setiap unit harus terhubung dengan tepat satu tipe. Satu tipe dapat memiliki satu atau beberapa unit.

### BR-FLD-003: Unit aktif

Hanya unit aktif yang dapat menerima booking baru. Penonaktifan unit tidak mengubah booking dan riwayat yang sudah ada.

### BR-FLD-004: Jam operasional

Seluruh sesi harus berada dalam jam operasional dan selesai pada tanggal yang sama.

## 5. Sesi dan Ketersediaan

### BR-SLOT-001: Durasi sesi

Satu sesi berdurasi tepat satu jam dan dimulai pada jam penuh.

### BR-SLOT-002: Multi-sesi

Satu booking dapat memiliki beberapa sesi yang berurutan pada tanggal, tipe, dan unit yang sama.

### BR-SLOT-003: Larangan bentrok

Satu unit tidak boleh memiliki lebih dari satu booking pada sesi yang sama.

### BR-SLOT-004: Satu unit untuk seluruh sesi

Sistem hanya dapat menerima booking jika menemukan satu unit dari tipe pilihan yang tersedia selama seluruh sesi.

### BR-SLOT-005: Pengecekan tidak mengunci

Pengecekan harga dan ketersediaan tidak membuat booking dan tidak mengunci sesi.

### BR-SLOT-006: Penyimpanan atomik

Pemeriksaan akhir, pemilihan unit, penyimpanan booking dan Payment awal, serta penguncian seluruh sesi harus dilakukan secara atomik.

## 6. Tarif

### BR-PRICE-001: Dasar tarif

Tarif ditentukan berdasarkan tipe lapangan, hari, rentang jam, dan harga per sesi satu jam. Tarif berlaku untuk seluruh unit dalam tipe tersebut.

### BR-PRICE-002: Larangan overlap

Aturan tarif aktif pada tipe dan hari yang sama tidak boleh memiliki rentang waktu yang bertumpuk.

### BR-PRICE-003: Kelengkapan tarif

Setiap sesi yang dipilih harus memiliki tepat satu tarif. Booking ditolak jika salah satu sesi tidak memiliki tarif.

### BR-PRICE-004: Total harga

Harga final adalah jumlah harga seluruh sesi dalam booking.

### BR-PRICE-005: Perhitungan server

Harga dihitung oleh server. Nilai harga dari browser bukan sumber kebenaran.

### BR-PRICE-006: Snapshot harga

Booking menyimpan harga final dan rincian harga setiap sesi. Perubahan tarif tidak mengubah booking lama secara otomatis.

## 7. Booking dan DP

### BR-BOOK-001: Tidak ada Draft

Permintaan pelanggan yang belum membayar DP tidak disimpan sebagai booking dan tidak mengunci sesi.

### BR-BOOK-002: Sumber booking

Setiap booking menyimpan sumber berupa WhatsApp, telepon, media sosial, datang langsung, atau lainnya.

### BR-BOOK-003: Syarat booking

Booking hanya dapat dibuat jika Payment telah mencapai minimal DP dan seluruh sesi masih tersedia. Pembayaran nol ditolak dan pembayaran melebihi harga final ditolak, sehingga booking baru selalu berstatus pembayaran `PartiallyPaid` atau `Paid`.

### BR-BOOK-004: Status awal

Booking yang berhasil dibuat langsung berstatus `Booked`.

### BR-DP-001: Konfigurasi DP

Minimal DP ditentukan owner sebagai persentase harga final. Nilai awal adalah 50%.

### BR-DP-002: Snapshot DP

Persentase dan nominal minimal DP disimpan pada booking. Perubahan konfigurasi hanya berlaku untuk booking berikutnya.

### BR-DP-003: DP saat konfirmasi

Minimal DP merupakan syarat ketika booking dibuat. Void setelahnya tidak mengubah status booking secara otomatis.

## 8. Pembayaran

### BR-PAY-001: Jenis transaksi

Jenis transaksi hanya `Payment`, yaitu uang yang benar-benar diterima dari pelanggan. `Void` merupakan status untuk menonaktifkan catatan transaksi yang salah, bukan transaksi keuangan baru.

### BR-PAY-002: Dampak transaksi

Hanya transaksi `Verified` yang memengaruhi pembayaran dan laporan. Transaksi `Void` diabaikan dalam perhitungan. Pencatatan oleh karyawan langsung dianggap terverifikasi karena karyawan wajib memastikan uang sudah diterima sebelum mencatat.

### BR-PAY-003: Payment

Payment mencatat uang yang benar-benar diterima, minimal sebesar minimal DP dan maksimal sebesar harga final. Owner dan karyawan dapat mencatatnya. Pembayaran nol dan pembayaran melebihi harga final ditolak server.

### BR-PAY-004: DITUNDA (Refund)

Refund tidak tersedia pada MVP saat ini.

### BR-PAY-005: DITUNDA

Tidak berlaku selama Refund tidak tersedia.

### BR-PAY-006: Void

Hanya owner yang dapat me-void transaksi dan wajib memiliki alasan. Void tidak menghapus catatan asli.

### BR-PAY-007: Pembayaran bersih

```text
Pembayaran bersih = total Payment non-Void
```

### BR-PAY-008: Sisa tagihan

```text
Sisa tagihan = harga final - pembayaran bersih
```

### BR-PAY-009: Status pembayaran

| Status          | Kondisi                         |
| --------------- | ------------------------------- |
| `PartiallyPaid` | pembayaran bersih < harga final |
| `Paid`          | pembayaran bersih = harga final |

Status pembayaran dihitung sistem dan tidak dapat dipilih manual. Status `Unpaid` tidak mungkin terjadi karena booking tanpa DP ditolak, dan status `Overpaid` tidak mungkin terjadi karena pembayaran melebihi harga final ditolak.

## 9. Status Booking

### BR-STS-001: Daftar status

Status booking adalah `Booked`, `CheckedIn`, `Completed`, dan `NoShow`.

### BR-STS-002: Transisi

Transisi yang diizinkan hanya:

```text
Booked -> CheckedIn -> Completed
Booked -> NoShow
```

### BR-STS-003: Tidak ada pembatalan

Booking tidak dapat dibatalkan. Pelanggan yang tidak hadir ditandai `NoShow`, dan pembayaran tidak berubah otomatis.

### BR-STS-004: Riwayat sesi

Booking yang telah `Completed` atau `NoShow` tetap tercatat pada unit dan sesi yang digunakan.

### BR-STS-005: Perubahan manual

Karyawan mencatat `CheckedIn`, `Completed`, dan `NoShow`. Sistem tidak mengubah status otomatis berdasarkan waktu pada MVP.

## 10. Reschedule (DITUNDA)

> Bagian ini DITUNDA dan tidak berlaku untuk MVP saat ini. Aturan di bawah disimpan sebagai referensi dan belum diimplementasikan.

### BR-RSCH-001: Booking yang dapat dipindahkan

Hanya booking berstatus `Booked` yang dapat di-reschedule.

### BR-RSCH-002: Batas reschedule

Satu booking dapat di-reschedule maksimal dua kali. Permintaan ketiga harus ditolak server.

### BR-RSCH-003: Validasi jadwal baru

Seluruh sesi baru harus berurutan, berada dalam jam operasional, memiliki tarif, dan tersedia pada satu unit.

### BR-RSCH-004: Perubahan atomik

Jadwal lama tetap berlaku sampai jadwal baru berhasil divalidasi dan disimpan.

### BR-RSCH-005: Harga dan pembayaran

Harga dihitung ulang menggunakan tarif jadwal baru. Transaksi lama tetap terhubung dan status pembayaran dihitung ulang terhadap harga baru.

### BR-RSCH-006: Selisih harga (DITUNDA)

Mengikuti penundaan reschedule. Selama reschedule belum tersedia, tidak ada perubahan harga setelah booking dibuat.

### BR-RSCH-007: Riwayat

Setiap reschedule wajib memiliki alasan dan menyimpan jadwal, unit, harga, pelaku, serta waktu sebelum dan sesudah perubahan.

## 11. CRM dan Laporan

### BR-CRM-001: Kunjungan berhasil

Hanya booking `Completed` yang dihitung sebagai kunjungan berhasil dan repeat booking.

### BR-CRM-002: Segmen pelanggan

Segmentasi dievaluasi berurutan:

1. `Pasif`: tidak memiliki booking Completed dalam 30 hari terakhir dan telah terdaftar lebih dari 30 hari.
2. `Loyal`: minimal lima booking Completed dan setidaknya satu selesai dalam 30 hari terakhir.
3. `Aktif`: dua sampai empat booking Completed dan setidaknya satu selesai dalam 30 hari terakhir.
4. `Baru`: pelanggan lainnya dengan nol atau satu booking Completed.

### BR-CRM-003: Repeat customer

Pelanggan disebut repeat customer jika memiliki sedikitnya dua booking `Completed`.

### BR-RPT-001: Periode nilai booking

Nilai booking dan performa lapangan dikelompokkan berdasarkan tanggal bermain.

### BR-RPT-002: Periode transaksi

Payment dikelompokkan berdasarkan tanggal transaksi.

### BR-RPT-003: Sisa tagihan laporan

Sisa tagihan laporan adalah jumlah sisa tagihan positif dari seluruh booking.

## 12. Riwayat

### BR-HIST-001: Aktivitas wajib dicatat

Perubahan status dan Void wajib masuk riwayat. (Reschedule dan Refund ditunda.)

### BR-HIST-002: Data riwayat

Riwayat minimal menyimpan pelaku, waktu, tindakan, alasan jika diwajibkan, serta nilai sebelum dan sesudah perubahan.

### BR-HIST-003: Riwayat tetap

Riwayat, booking, dan transaksi yang telah dibuat tidak boleh dihapus melalui alur operasional biasa.
