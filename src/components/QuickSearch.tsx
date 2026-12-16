"use client";
import { useState } from "react";
const iso = (d: Date) => d.toISOString().slice(0, 10);
export default function QuickSearch() {
  const today = iso(new Date());
  const [inn, setIn] = useState(today);
  const [out, setOut] = useState(iso(new Date(Date.now() + 864e5)));
  const nights = Math.max(0, Math.round((+new Date(out) - +new Date(inn)) / 864e5));
  return (
    <form action="/booking" className="fade-in mt-8 grid max-w-3xl gap-3 rounded-xl bg-white/10 p-4 backdrop-blur md:grid-cols-4">
      <label className="text-xs text-slate-200">Check-in
        <input type="date" name="in" min={today} value={inn} onChange={(e) => { setIn(e.target.value); if (e.target.value >= out) setOut(iso(new Date(+new Date(e.target.value) + 864e5))); }} className="mt-1 w-full rounded p-2 text-navy" />
      </label>
      <label className="text-xs text-slate-200">Check-out
        <input type="date" name="out" min={inn} value={out} onChange={(e) => setOut(e.target.value)} className="mt-1 w-full rounded p-2 text-navy" />
      </label>
      <label className="text-xs text-slate-200">Tamu
        <input type="number" name="guests" min={1} defaultValue={2} className="mt-1 w-full rounded p-2 text-navy" />
      </label>
      <button className="self-end rounded-lg bg-gold py-2.5 font-semibold text-navy transition hover:scale-105 active:scale-95">Cari · {nights} malam</button>
    </form>
  );
}
