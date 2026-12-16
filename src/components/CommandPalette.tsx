"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function CommandPalette({ items }: { items: { label: string; href: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const list = items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));
  const show = () => { setOpen(true); setQ(""); setIdx(0); };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); setQ(""); setIdx(0); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  const go = (href: string) => { setOpen(false); router.push(href); };
  return (
    <>
      <button onClick={show} className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-sm text-slate-500 transition hover:bg-slate-100 md:flex"><Search size={14} />Cari menu<kbd className="rounded bg-slate-100 px-1 text-xs">Ctrl K</kbd></button>
      {open && (
        <div onClick={() => setOpen(false)} className="fade-in fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-24 backdrop-blur-sm">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, list.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                if (e.key === "Enter" && list[idx]) go(list[idx].href);
              }} placeholder="Ketik untuk mencari halaman…" className="w-full border-b p-4 outline-none" />
            <div className="max-h-72 overflow-y-auto p-2">
              {list.length === 0 && <p className="p-3 text-sm text-slate-400">Tidak ada hasil.</p>}
              {list.map((it, n) => <button key={it.label} onClick={() => go(it.href)} onMouseEnter={() => setIdx(n)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${n === idx ? "bg-navy text-white" : ""}`}>{it.label}</button>)}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
