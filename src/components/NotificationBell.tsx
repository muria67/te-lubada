"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
type N = { id: number; title: string; body: string };
export default function NotificationBell() {
  const [data, setData] = useState<{ unread: number; items: N[] }>({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const last = useRef<number | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/notifications", { cache: "no-store" });
        if (!r.ok || !alive) return;
        const d = await r.json();
        const maxId: number = d.items[0]?.id ?? 0;
        if (last.current !== null && maxId > last.current) toast.info(d.items[0].title, { description: d.items[0].body });
        last.current = Math.max(maxId, last.current ?? 0);
        setData(d);
      } catch {}
    };
    load();
    const t = setInterval(load, 15000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} title="Notifikasi" className="relative rounded-lg p-2 hover:bg-slate-100">
        <Bell size={18} className={data.unread ? "animate-pulse text-gold" : ""} />
        {data.unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] text-white">{data.unread}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fade-in absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/5">
            {data.items.length === 0 && <p className="p-4 text-sm text-slate-400">Belum ada notifikasi.</p>}
            {data.items.map((n) => <div key={n.id} className="border-b p-3 text-sm"><p className="font-semibold text-navy">{n.title}</p><p className="truncate text-xs text-slate-500">{n.body}</p></div>)}
            <Link href="/notifications" onClick={() => setOpen(false)} className="block p-3 text-center text-sm text-gold-600 hover:bg-slate-50">Lihat semua →</Link>
          </div>
        </>
      )}
    </div>
  );
}
