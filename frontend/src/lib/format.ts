/** "4 Desember 2026" */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  // Tanggal murni (YYYY-MM-DD) dibaca sebagai tanggal lokal supaya tidak bergeser hari.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

/** "Rp 100.000" */
export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}
