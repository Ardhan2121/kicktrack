function gmtLabel(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(new Date());
  const offset =
    parts.find((part) => part.type === "timeZoneName")?.value ?? "";
  return `${timeZone} (${offset})`;
}

export const indonesiaTimezoneOptions = (
  ["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura"] as const
).map((value) => ({ value, label: gmtLabel(value) }));
