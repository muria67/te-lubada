"use client";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="rounded-lg bg-navy px-4 py-2 text-sm text-white transition hover:bg-navy-700 print:hidden">Cetak / Simpan PDF</button>;
}
