export const ERROR_CATALOG = {
  // 400
  VALIDATION_ERROR: { status: 400, message: "Data yang dikirim tidak valid." },
  INSUFFICIENT_DOWN_PAYMENT: {
    status: 400,
    message: "Uang muka kurang dari minimal DP.",
  },
  PAYMENT_EXCEEDS_TOTAL: { status: 400, message: "Pembayaran melebihi total tagihan." },
  INVALID_STATUS_TRANSITION: { status: 400, message: "Status tidak dapat diubah." },
  OUTSTANDING_PAYMENT_REQUIRED: {
    status: 400,
    message: "Masih ada sisa tagihan. Lunasi dulu.",
  },
  BOOKING_NOT_TODAY: {
    status: 400,
    message: "Aksi hanya bisa dilakukan pada tanggal booking.",
  },
  SESSION_NOT_STARTED: { status: 400, message: "Sesi belum dimulai." },
  FIELD_TYPE_HAS_ACTIVE_UNITS: {
    status: 400,
    message: "Nonaktifkan seluruh unit aktif tipe ini sebelum menonaktifkan tipenya.",
  },
  // 401
  INVALID_CREDENTIALS: { status: 401, message: "Sesi berakhir. Silakan masuk kembali." },
  INVALID_CURRENT_PASSWORD: { status: 401, message: "Kata sandi lama tidak sesuai." },
  UNAUTHORIZED: { status: 401, message: "Sesi berakhir, silakan login ulang." },
  // 403
  FORBIDDEN: { status: 403, message: "Akses ditolak untuk peran ini." },
  ACCOUNT_INACTIVE: { status: 403, message: "Akun sudah nonaktif. Hubungi owner." },
  CUSTOMER_INACTIVE: { status: 403, message: "Pelanggan sudah dinonaktifkan." },
  // 404
  BOOKING_NOT_FOUND: { status: 404, message: "Booking tidak ditemukan." },
  FIELD_TYPE_NOT_FOUND: { status: 404, message: "Tipe lapangan tidak ditemukan." },
  FIELD_UNIT_NOT_FOUND: { status: 404, message: "Unit lapangan tidak ditemukan." },
  CUSTOMER_NOT_FOUND: { status: 404, message: "Pelanggan tidak ditemukan." },
  EMPLOYEE_NOT_FOUND: { status: 404, message: "Karyawan tidak ditemukan." },
  TARIFF_NOT_FOUND: { status: 404, message: "Tarif tidak ditemukan." },
  TRANSACTION_NOT_FOUND: { status: 404, message: "Transaksi tidak ditemukan." },
  PRICING_SLOTS_INVALID: {
    status: 404,
    message: "Salah satu jam berada di luar jam operasional.",
  },
  // 409
  SLOT_UNAVAILABLE: { status: 409, message: "Slot tidak tersedia." },
  CUSTOMER_PHONE_CONFLICT: {
    status: 409,
    message: "Nomor telepon sudah dipakai pelanggan lain.",
  },
  EMPLOYEE_EMAIL_CONFLICT: {
    status: 409,
    message: "Email sudah dipakai karyawan lain.",
  },
  TRANSACTION_ALREADY_VOID: { status: 409, message: "Transaksi sudah di-void." },
} as const satisfies Record<string, { status: number; message: string }>;

export type ErrorCode = keyof typeof ERROR_CATALOG;
