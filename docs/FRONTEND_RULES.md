# Frontend Development Rules KickTrack

## 1. Tujuan

Dokumen ini menjadi aturan pengembangan frontend KickTrack. Aturan berlaku untuk aplikasi di `apps/*`, shared UI di `packages/ui`, dan kontrak data di `packages/contracts`.

Kata **wajib**, **dilarang**, dan **harus** bersifat normatif. Pengecualian hanya diperbolehkan jika kebutuhan teknisnya nyata dan dijelaskan pada perubahan terkait.

## 2. Urutan Pemilihan Komponen

Sebelum membuat komponen atau markup baru, gunakan urutan berikut:

1. Gunakan komponen shadcn yang sudah tersedia di `packages/ui`.
2. Cari komponen resmi shadcn jika komponen belum tersedia.
3. Tambahkan komponen melalui shadcn CLI sesuai konfigurasi workspace.
4. Susun kebutuhan kompleks dengan mengomposisikan komponen shadcn.
5. Buat komponen custom hanya jika shadcn tidak menyediakan primitive yang sesuai.

Komponen shadcn wajib digunakan untuk kebutuhan yang sudah memiliki padanan, antara lain:

| Kebutuhan             | Komponen                                                           |
| --------------------- | ------------------------------------------------------------------ |
| Tindakan              | `Button`                                                           |
| Form control          | `Input`, `Select`, `Checkbox`, `Textarea`, atau komponen form lain |
| Form layout           | `Field`, `FieldGroup`, dan `FieldSet`                              |
| Data tabular          | `Table`                                                            |
| Status                | `Badge`                                                            |
| Loading               | `Skeleton` atau `Spinner`                                          |
| Empty state           | `Empty`                                                            |
| Pemisah               | `Separator`                                                        |
| Menu tindakan         | `DropdownMenu`                                                     |
| Modal                 | `Dialog`, `Sheet`, atau `Drawer` sesuai konteks                    |
| Konfirmasi destruktif | `AlertDialog`                                                      |
| Notifikasi            | `Sonner`                                                           |

Dilarang membuat ulang komponen tersebut menggunakan elemen generik yang diberi styling manual.

## 3. Aturan Styling

### 3.1 Ketentuan utama

- Dilarang menambahkan arbitrary utility seperti `w-[70px]`, `bg-[#123456]`, `grid-cols-[1fr_auto]`, atau `[&_svg]:size-4`.
- Dilarang menambahkan important modifier seperti `h-8!` atau `pl-2!`.
- Dilarang menggunakan warna mentah seperti `text-green-500`, `bg-red-600`, atau nilai hex.
- Gunakan semantic token seperti `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, dan `text-destructive`.
- Gunakan `variant`, `size`, dan props resmi komponen sebelum menambahkan `className`.
- Dilarang mengubah warna, tipografi, radius, shadow, atau visual bawaan komponen shadcn dari feature code.
- Dilarang membuat CSS baru jika kebutuhan dapat dipenuhi oleh komponen, variant, atau token yang tersedia.
- Gunakan `cn()` untuk class kondisional. Dilarang menyusun class dengan template literal kondisional.
- Gunakan `gap-*`, bukan `space-x-*` atau `space-y-*`.
- Gunakan `size-*` ketika lebar dan tinggi sama.

### 3.2 Utility yang diperbolehkan

Utility Tailwind standar hanya digunakan untuk struktur, layout, dan perilaku responsif yang tidak disediakan sebagai props komponen, misalnya:

```text
flex grid block hidden
flex-col flex-row items-center justify-between
gap-* p-* px-* py-*
w-full min-w-0 overflow-x-auto
sm:* md:* lg:*
```

Utility harus memakai skala standar Tailwind. Jika suatu layout membutuhkan arbitrary value, evaluasi ulang struktur komponen atau token desain terlebih dahulu.

### 3.3 Source resmi shadcn

Source yang dihasilkan oleh shadcn CLI dapat mengandung arbitrary selector atau utility internal. Source resmi tersebut tidak perlu ditulis ulang hanya untuk memenuhi aturan ini.

Pengecualian ini hanya berlaku untuk implementasi internal komponen hasil registry shadcn. Kode halaman, feature, dan komponen reusable yang ditulis manual tetap dilarang menambahkan arbitrary utility.

## 4. Penempatan Komponen

| Jenis kode                                            | Lokasi                                    |
| ----------------------------------------------------- | ----------------------------------------- |
| Primitive dan komponen reusable domain-agnostic       | `packages/ui/src/components`              |
| Hook UI reusable domain-agnostic                      | `packages/ui/src/hooks`                   |
| Utility presentasional reusable                       | `packages/ui/src/lib`                     |
| Komponen khusus domain                                | `apps/<app>/features/<domain>/components` |
| Hook khusus domain                                    | `apps/<app>/features/<domain>/hooks`      |
| Transformasi dan helper khusus domain                 | `apps/<app>/features/<domain>/lib`        |
| Label, options filter, dan column tabel khusus domain | `apps/<app>/features/<domain>/constants`  |
| Mock data khusus domain                               | `apps/<app>/features/<domain>/data`       |
| Route dan page orchestration                          | `apps/<app>/app`                          |
| Schema dan tipe kontrak                               | `packages/contracts`                      |

### 4.1 Shared UI

Komponen di `packages/ui` wajib:

- Tidak mengetahui istilah bisnis KickTrack.
- Tidak mengimpor schema atau tipe domain.
- Tidak melakukan data fetching domain.
- Tidak menjalankan business rule.
- Menerima data, state, event handler, dan konten melalui props.
- Menggunakan generic jika bentuk data consumer dapat berbeda.

Nama seperti `BookingTable`, `PaymentStatusBadge`, atau `CustomerFilter` dilarang berada di `packages/ui`.

### 4.2 Feature domain

Komponen ditempatkan di feature jika mengandung salah satu hal berikut:

- Nama atau istilah domain.
- Status domain.
- Filter domain.
- Izin berdasarkan role.
- Format atau tindakan khusus proses bisnis.
- Ketergantungan pada kontrak domain.

Contoh penempatan:

```text
apps/admin/features/bookings/components/bookings-table.tsx
apps/admin/features/bookings/components/booking-status-badge.tsx
apps/admin/features/bookings/components/bookings-table-toolbar.tsx
```

### 4.3 Page

File page bertanggung jawab atas:

- Pengambilan data.
- Authorization dan pembatasan role.
- Pembacaan route dan search params.
- Penyusunan layout dan feature.
- Penyediaan boundary loading dan error jika diperlukan.

Page tidak boleh menjadi tempat implementasi detail komponen domain yang besar.

### 4.4 Constants feature

- Setiap feature menyimpan label, options filter, dan column tabel di satu file: `apps/<app>/features/<domain>/constants/<domain>-labels.ts`.
- Nama export memakai `UPPER_SNAKE_CASE`, misalnya `BOOKING_STATUS_LABELS`, `BOOKING_STATUS_OPTIONS`, dan `BOOKING_TABLE_COLUMN_LABELS`.
- Options filter memakai bentuk `{ label, value }[]` dengan `as const`.
- Label yang dipakai di dua tempat atau lebih (badge, filter, tabel) wajib diambil dari constants. Dilarang mendefinisikan ulang label yang sama secara inline di komponen.
- Feature boleh mengimpor constants milik feature lain jika labelnya identik (contoh: schedule memakai `BOOKING_STATUS_LABELS`). Dilarang menyalin isi yang sama ke file baru.

Contoh struktur:

```text
apps/admin/features/bookings/constants/booking-labels.ts
apps/admin/features/customers/constants/customer-labels.ts
apps/admin/features/employees/constants/employee-labels.ts
apps/admin/features/fields/constants/field-labels.ts
apps/admin/features/pricing/constants/pricing-labels.ts
apps/admin/features/transactions/constants/transaction-labels.ts
```

### 4.5 Mock backend

Selama backend belum tersedia, mutasi data dilarang dipalsukan:

- State list dan detail bersifat read-only: `const [items] = useState(initialItems)`. Dilarang memakai `setState` untuk berpura-pura menyimpan, mengubah, atau menghapus data, termasuk membuat ID berbasis `Date.now()`.
- Handler simpan, ubah, hapus, dan ubah status wajib memakai `alert("TODO: ... backend")`, misalnya `alert("TODO: simpan tarif ke backend")`.
- State murni tampilan tetap diperbolehkan, misalnya buka-tutup sheet dan dialog, tabs, serta filter lokal.
- Validasi lokal yang tidak membutuhkan server tetap berjalan, misalnya pengecekan tarif bertumpuk di pricing.

## 5. API Komponen

- Public props wajib memiliki tipe eksplisit.
- Gunakan composition, `children`, slot, atau render prop untuk variasi konten.
- Hindari komponen dengan banyak boolean props yang saling bergantung.
- Pisahkan komponen hanya jika bagian tersebut reusable, memiliki tanggung jawab jelas, atau mengurangi kompleksitas nyata.
- Jangan membuat abstraction sebelum terdapat kebutuhan penggunaan yang jelas.
- Komponen presentasional tidak boleh mengatur data fetching.
- Shared component tidak boleh mengunci consumer ke library fetching tertentu.
- Shared component yang stateful harus mendukung controlled state jika state dapat berasal dari server, URL, atau parent.
- Jangan menambahkan backward compatibility tanpa persisted data, external consumer, atau kebutuhan eksplisit.

## 6. Kontrak Data dengan Zod

### 6.1 Sumber kebenaran

- Semua kontrak data lintas boundary wajib menggunakan Zod di `packages/contracts`.
- Zod schema menjadi sumber kebenaran utama untuk bentuk data.
- TypeScript type wajib diturunkan menggunakan `z.infer`.
- Dilarang menulis ulang `interface` atau `type` yang menduplikasi schema.
- Schema dipisahkan berdasarkan domain, misalnya `auth.ts`, `bookings.ts`, dan `customers.ts`.
- Schema dan tipe yang digunakan consumer wajib diekspor melalui package contract.

Boundary mencakup:

- Request API.
- Response API.
- Form submission.
- Route params dan search params.
- Data dari storage.
- Data dari service eksternal.
- Import file atau input lain yang tidak dipercaya.

### 6.2 Validasi boundary

- Validasi dilakukan ketika data memasuki boundary aplikasi.
- Gunakan `parse` jika data invalid harus menghentikan proses.
- Gunakan `safeParse` jika error perlu diubah menjadi feedback terstruktur.
- Komponen presentasional menerima data yang sudah tervalidasi.
- Type assertion dilarang digunakan untuk melewati validasi.
- Mock data wajib memenuhi tipe hasil infer schema.

Contoh kontrak:

```ts
import { z } from "zod";

export const bookingStatusSchema = z.enum([
  "booked",
  "checked_in",
  "completed",
  "cancelled",
  "no_show",
]);

export const bookingSchema = z.object({
  id: z.string().min(1),
  customerName: z.string().min(1),
  totalPrice: z.number().nonnegative(),
  status: bookingStatusSchema,
});

export type Booking = z.infer<typeof bookingSchema>;
export type BookingStatus = z.infer<typeof bookingStatusSchema>;
```

Contoh validasi:

```ts
const booking = bookingSchema.parse(response);

const result = bookingSchema.safeParse(formInput);

if (!result.success) {
  return {
    success: false,
    errors: z.flattenError(result.error),
  };
}
```

### 6.3 Batas dependency

- `packages/contracts` tidak boleh bergantung pada React atau komponen UI.
- `packages/ui` tidak boleh mengimpor kontrak domain.
- Feature dan server layer boleh mengimpor schema serta hasil infer dari `packages/contracts`.
- Business rule tetap di service atau domain layer. Zod memvalidasi bentuk dan constraint input, bukan menggantikan seluruh business rule.

### 6.4 Batas validasi frontend (UI-only)

- Fokus frontend adalah membangun UI dan interaksi tampilan.
- Mock data hanya untuk tampilan dan demo interaksi lokal.
- Validasi frontend hanya boleh untuk constraint yang dapat diputuskan tanpa data server, misalnya:
  - Field wajib diisi.
  - Panjang minimal atau maksimal karakter.
  - Format email, nomor telepon, URL, tanggal, atau pola input.
  - Rentang angka yang murni kebutuhan input lokal.
  - Kecocokan antar field dalam form yang sama, misalnya konfirmasi password.
- Dilarang melakukan validasi yang membutuhkan sumber kebenaran server, antara lain:
  - Pengecekan uniqueness seperti email atau nomor telepon sudah digunakan.
  - Authorization, role, ownership, session, atau pembatasan akses.
  - Stok, kuota, saldo, status mutasi, concurrency, atau business rule backend lain.
  - Mengarang kebijakan baru yang tidak ada di requirement, misalnya batas minimal password.
- Dilarang meneruskan koleksi data existing ke form hanya untuk pengecekan duplikat, misalnya `existingEmails` atau `existingPhones`.
- Error milik server seperti `409 conflict` ditampilkan dari response backend saat integrasi tersedia, bukan diprediksi di frontend.
- Penanganan error API wajib lewat `toastApiError` dari `@/lib/api/error-toast`. Dilarang menulis mapping kode error manual (`if/else` atau `switch` atas `ApiError.code`) di komponen — satu-satunya `instanceof ApiError` yang boleh ada adalah di dalam `error-toast.ts`.
- Pesan error baru wajib ditambahkan ke katalog `ERROR_MESSAGES` di `@/lib/api/error-messages.ts`, dengan kode yang sudah terdaftar di enum `*ErrorCodeSchema` contracts. Kode baru tanpa pesan = type error (katalog bersifat exhaustive).
- Pengecualian per layar hanya lewat opsi `toastApiError`: `overrides` (kalimat khusus konteks), `useServerMessage` (pesan dinamis ada nominal dari server), `onCode` (efek samping seperti `mutate()` ulang), `fallbackMessage`.

## 7. TypeScript

- Dilarang menggunakan `any` pada kode aplikasi.
- Gunakan `unknown` dan type guard untuk data yang belum tervalidasi.
- Manfaatkan type inference untuk variabel lokal yang sudah jelas.
- Gunakan explicit return type untuk public API dan fungsi kompleks.
- Gunakan generic constraint pada komponen reusable.
- Hindari type assertion. Gunakan narrowing, schema validation, atau type guard.
- Jangan melemahkan konfigurasi TypeScript untuk menghilangkan error.
- Jangan memakai `@ts-ignore` atau `@ts-expect-error` tanpa alasan yang terdokumentasi dan terverifikasi.

## 8. Composition Shadcn

- `SelectItem` wajib berada di dalam `SelectGroup`.
- `DropdownMenuItem` dan variannya wajib berada di dalam `DropdownMenuGroup`.
- `TabsTrigger` wajib berada di dalam `TabsList`.
- `Dialog`, `Sheet`, dan `Drawer` wajib memiliki title yang dapat diakses.
- `Avatar` wajib memiliki `AvatarFallback`.
- Form wajib memakai composition `Field` dan `FieldGroup` jika komponen tersebut tersedia.
- Validation state menggunakan `data-invalid` pada field dan `aria-invalid` pada control.
- Jangan membuat spinner, skeleton, empty state, badge, separator, atau alert manual.

## 9. Ikon

- Gunakan `lucide-react` sesuai konfigurasi proyek.
- Gunakan ikon sebagai import, bukan nama ikon berbentuk string.
- Ikon di dalam `Button` menggunakan atribut `data-icon`.
- Jangan memberi sizing class manual pada ikon di dalam komponen shadcn.
- Tombol yang hanya berisi ikon wajib memiliki `aria-label`.
- Ikon tidak boleh menjadi satu-satunya pembeda status atau hasil tindakan.

## 10. Accessibility

- Semua kontrol interaktif harus dapat digunakan dengan keyboard.
- Gunakan elemen semantik sesuai tindakan. Navigasi menggunakan link dan tindakan menggunakan button.
- Input wajib memiliki label yang terhubung atau `aria-label` yang jelas.
- Sorting, filtering, pagination, dan menu wajib memiliki accessible name.
- Status tidak boleh dibedakan berdasarkan warna saja.
- Loading, empty, success, dan error state harus memiliki informasi teks.
- Focus indicator tidak boleh dihilangkan.
- Tindakan destruktif wajib memiliki label dan konfirmasi yang jelas.

## 11. Responsive Design

- Semua halaman wajib berfungsi pada desktop dan perangkat seluler.
- Toolbar dan kelompok tindakan harus dapat stack pada viewport kecil.
- Gunakan horizontal scrolling milik primitive `Table` untuk tabel lebar.
- Jangan menggunakan ukuran arbitrary untuk menyelesaikan masalah responsif.
- Informasi atau tindakan utama tidak boleh dihilangkan hanya untuk mengecilkan layout.
- Lakukan pengujian pada ukuran mobile dan desktop untuk perubahan layout signifikan.

## 12. Server dan Client Component

- Gunakan Server Component sebagai default pada Next.js App Router.
- Tambahkan `"use client"` hanya jika komponen memakai hooks, event handler, context client, atau browser API.
- Jangan meneruskan data yang tidak diperlukan ke Client Component.
- Data yang melewati server-client boundary harus serializable.
- Definisi seperti TanStack `ColumnDef` yang berisi callback dibuat pada Client Component.
- Fetching dan transformasi data utama dilakukan sedekat mungkin dengan server atau feature data layer.

## 13. State dan Data

- Jangan menyimpan derived state menggunakan `useEffect`.
- State query, pagination, sorting, dan filter server dikelola oleh feature atau page.
- `packages/ui` hanya menerima state dan callback melalui API generik.
- Gunakan transition atau deferred value jika pembaruan non-urgent terbukti mengganggu interaksi.
- Jangan menambahkan `useMemo` atau `useCallback` secara default tanpa kebutuhan yang jelas.
- Jangan menyimpan request state yang sama di beberapa tempat.
- Nilai harga, tanggal, dan status untuk sorting harus memakai data mentah, bukan string hasil format.

## 14. Feedback UI

Setiap feature yang mengambil atau memutasi data harus mempertimbangkan:

- Loading state.
- Empty state.
- Error state.
- Disabled state.
- Pending action state.
- Success atau failure feedback.
- Konfirmasi tindakan destruktif.

Button loading disusun menggunakan `Button`, `Spinner`, dan state `disabled`. Jangan menambahkan prop custom seperti `isLoading` ke primitive `Button`.

## 15. Import

Gunakan direct component import:

```tsx
import { Button } from "@repo/ui/components/button";
import { DataTable } from "@repo/ui/components/data-table";
```

Hindari barrel import besar yang membawa modul yang tidak digunakan atau membuat dependency boundary tidak jelas.

## 16. Verifikasi

Sebelum perubahan frontend dianggap selesai, jalankan pemeriksaan yang relevan:

```bash
npm run check-types
npm run lint
npx prettier --check "<file-yang-diubah>"
```

Jalankan test terkait jika tersedia. Build dijalankan untuk perubahan integrasi atau sebelum release, kecuali task secara eksplisit meminta build dilewati.

Verifikasi manual wajib mencakup perilaku utama, state loading dan empty, navigasi keyboard, serta layout mobile dan desktop jika perubahan memiliki tampilan visual.

## 17. Checklist Review

- [ ] Sudah mengecek komponen shadcn yang tersedia?
- [ ] Komponen shadcn digunakan untuk kebutuhan yang memiliki padanan?
- [ ] Tidak ada arbitrary utility, important modifier, atau warna hardcoded baru?
- [ ] `className` hanya digunakan untuk kebutuhan layout yang diperlukan?
- [ ] Komponen domain ditempatkan di feature, bukan `packages/ui`?
- [ ] Label, options, dan column tabel diambil dari `constants` feature, bukan definisi inline ganda?
- [ ] Tidak ada mock penyimpanan (`setState` palsu / ID `Date.now()`), handler mutasi memakai `alert("TODO ...")`?
- [ ] Shared UI bebas dari business rule dan dependency domain?
- [ ] Kontrak lintas boundary menggunakan Zod?
- [ ] Tipe kontrak diturunkan melalui `z.infer`?
- [ ] Tidak ada duplikasi tipe kontrak atau penggunaan `any`?
- [ ] Validasi frontend hanya memakai constraint lokal tanpa cek uniqueness atau business rule server?
- [ ] Loading, empty, error, dan disabled state sudah dipertimbangkan?
- [ ] UI dapat digunakan dengan keyboard dan memiliki accessible name?
- [ ] UI berfungsi pada mobile dan desktop?
- [ ] Type-check, lint, dan format sudah lulus?
