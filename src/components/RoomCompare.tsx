"use client";
import Link from "next/link";
import { useState } from "react";
import { idr } from "@/lib/utils";
type T = { id: number; name: string; price: number; capacity: number; img: string; facilities: string[] };
export default function RoomCompare({ types }: { types: T[] }) {
  const [sel, setSel] = useState<number[]>([]);
  const toggle = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 3 ? [...s.slice(1), id] : [...s, id]));
  const chosen = types.filter((t) => sel.includes(t.id));
  const facs = [...new Set(chosen.flatMap((t) => t.facilities))];
  return (
    <div>
      <div className="flex flex-wrap gap-2">{types.map((t) => <button key={t.id} onClick={() => toggle(t.id)} className={`rounded-full border px-4 py-1 text-sm transition active:scale-95 ${sel.includes(t.id) ? "border-gold bg-gold font-semibold text-navy" : "bg-white"}`}>{t.name}</button>)}</div>
      {chosen.length < 2 ? <p className="mt-3 text-sm text-slate-400">Pilih 2–3 tipe kamar untuk dibandingkan.</p> : (
        <div className="fade-in mt-4 overflow-x-auto rounded-lg bg-white p-3 shadow">
          <table className="w-full text-center text-sm">
            <thead><tr><th />{chosen.map((t) => <th key={t.id} className="p-2"><img src={t.img} alt={t.name} className="mx-auto h-24 w-36 rounded object-cover" /><p className="mt-1 font-semibold text-navy">{t.name}</p></th>)}</tr></thead>
            <tbody>
              <tr className="border-t"><td className="p-2 text-left text-slate-500">Harga / malam</td>{chosen.map((t) => <td key={t.id} className="font-bold text-gold-600">{idr(t.price)}</td>)}</tr>
              <tr className="border-t"><td className="p-2 text-left text-slate-500">Kapasitas</td>{chosen.map((t) => <td key={t.id}>{t.capacity} tamu</td>)}</tr>
              {facs.map((f) => <tr key={f} className="border-t"><td className="p-2 text-left text-slate-500">{f}</td>{chosen.map((t) => <td key={t.id} className={t.facilities.includes(f) ? "text-green-600" : "text-slate-300"}>{t.facilities.includes(f) ? "✓" : "–"}</td>)}</tr>)}
              <tr className="border-t"><td />{chosen.map((t) => <td key={t.id} className="p-2"><Link href={`/booking?type=${t.id}`} className="rounded-lg bg-navy px-3 py-1 text-white">Pesan</Link></td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
