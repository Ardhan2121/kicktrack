/**
 * Backend menyimpan telepon bentuk `62…` (tanpa `+`), sedangkan
 * `react-phone-number-input` butuh E.164 (`+62…`) untuk parse/format.
 */
export function toE164(phone: string): string {
  const trimmed = phone.trim();
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
}
