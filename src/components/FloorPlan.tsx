"use client";
import { useState } from "react";
import { toast } from "sonner";
import { updateRoomStatus } from "@/actions/ops";
import { roomImage } from "@/lib/utils";
type R = { id: number; number: string; status: string; type: string; photos: unknown };
const C: Record<string, string> = { AVAILABLE: "bg-green-500", OCCUPIED: "bg-navy", RESERVED: "bg-gold", CLEANING: "bg-amber-500", MAINTENANCE: "bg-red-600" };
export default function FloorPlan({ rooms }: { rooms: R[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const floors = [...new Set(rooms.map((r) => r.number.slice(0, -2) || "1"))].sort();
  const cur = rooms.find((r) => r.id === sel);
  async function change(status: string) {
    if (!cur) return;
    setBusy(true);
    const fd = new FormData(); fd.set("id", String(cur.id)); fd.set("status", status);
    try { const r = await updateRoomStatus(fd); if (r.error) toast.error(r.error); else toast.success(`Kamar ${cur.number} → ${status}`); }
    catch { toast.error("Gagal mengubah status"); }
    setBusy(false);
  }
  return (
    <div className="space-y-4 rounded-lg bg-white p-4 shadow">
      <div className="flex flex-wrap gap-3 text-xs">{Object.entries(C).map(([s, c]) => <span key={s}><i className={`mr-1 inline-block h-3 w-3 rounded ${c}`} />{s}</span>)}</div>
      {floors.map((f) => (
        <div key={f}>
          <p className="mb-1 text-xs font-semibold text-slate-500">Lantai {f}</p>
          <div className="flex flex-wrap gap-2">{rooms.filter((r) => (r.number.slice(0, -2) || "1") === f).map((r) => (
            <button key={r.id} onClick={() => setSel(r.id)} title={`${r.type} — ${r.status}`} className={`h-14 w-20 rounded-lg text-sm font-bold text-white transition hover:scale-110 active:scale-95 ${C[r.status]} ${sel === r.id ? "ring-4 ring-gold/60" : ""}`}>{r.number}</button>
          ))}</div>
        </div>
      ))}
      {cur ? (
        <div className="fade-in flex flex-wrap items-center gap-4 rounded-lg border p-3">
          <img src={roomImage(cur.photos, cur.type)} alt="" className="h-20 w-28 rounded object-cover" />
          <div><p className="font-semibold text-navy">No. {cur.number} — {cur.type}</p><p className="text-xs text-slate-500">Status sekarang: {cur.status}</p></div>
          <div className="flex flex-wrap gap-1">{Object.keys(C).map((s) => <button key={s} disabled={busy || s === cur.status} onClick={() => change(s)} className={`rounded-lg px-3 py-1 text-xs text-white transition active:scale-95 disabled:opacity-40 ${C[s]}`}>{s}</button>)}</div>
        </div>
      ) : <p className="text-sm text-slate-400">Klik sebuah kamar di denah untuk melihat dan mengubah statusnya.</p>}
    </div>
  );
}
