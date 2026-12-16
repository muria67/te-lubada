"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Armchair, BarChart3, CalendarDays, Star, Bell, Building2, CalendarPlus, CalendarCheck, ChevronLeft, Circle, CreditCard, Database, DoorOpen, FileText, History, LayoutDashboard, Menu, MessageSquareWarning, Receipt, Settings, Sparkles, Tag, Undo2, UserRound, Users, Wallet, X, type LucideIcon } from "lucide-react";
const ICONS: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard, "Metode Pembayaran": Wallet, "Status Kamar": DoorOpen, Fasilitas: Armchair, "Performa Petugas": BarChart3, "Kalender Kamar": CalendarDays, Ulasan: Star, "Harga Kamar": Tag, "Tipe Kamar": DoorOpen, Notifikasi: Bell, "Booking Manual": CalendarPlus, Pendapatan: Wallet, Booking: CalendarCheck, Pengguna: Users, Kamar: DoorOpen, Pelanggan: UserRound,
  Pembayaran: CreditCard, Housekeeping: Sparkles, Komplain: MessageSquareWarning, Pengaturan: Settings, "Activity Log": History,
  Backup: Database, Promo: Tag, Laporan: FileText, Refund: Undo2, Invoice: Receipt,
};
export default function Sidebar({ items, name, role }: { items: { label: string; href?: string; badge?: number }[]; name: string; role: string }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setCollapsed(localStorage.getItem("tlh-sb") === "1"); } catch {} }, []);
  useEffect(() => setOpen(false), [path]);
  const toggle = () => { const n = !collapsed; setCollapsed(n); try { localStorage.setItem("tlh-sb", n ? "1" : "0"); } catch {} };
  const hide = collapsed ? "md:hidden" : "";
  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed left-3 top-3 z-30 rounded-lg bg-navy p-2 text-white shadow md:hidden"><Menu size={18} /></button>
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-navy to-[#071426] text-white shadow-xl transition-all duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "md:w-[76px]" : "md:w-64"}`}>
        <div className="flex items-center gap-3 border-b border-white/10 p-4">
          <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold text-navy"><Building2 size={20} /></span>
            <span className={`truncate font-bold leading-tight tracking-widest ${hide}`}>TE LUBADA<br /><span className="text-gold">HOTEL</span></span>
          </Link>
          <button onClick={toggle} title="Kecilkan / besarkan" className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white md:block"><ChevronLeft size={18} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} /></button>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 md:hidden"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((it) => {
            const Icon = ICONS[it.label] ?? Circle;
            const base = "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm";
            if (!it.href) return (
              <div key={it.label} title="Segera hadir" className={`${base} cursor-not-allowed text-slate-500`}>
                <Icon size={18} className="shrink-0" /><span className={`truncate ${hide}`}>{it.label}</span>
                <span className={`ml-auto rounded bg-white/10 px-1.5 text-[10px] ${hide}`}>segera</span>
              </div>
            );
            const active = it.href === path;
            return (
              <Link key={it.label} href={it.href} title={it.label} className={`${base} ${active ? "bg-white/10 font-medium text-gold" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
                {active && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-gold" />}
                <Icon size={18} className="shrink-0 transition-transform duration-200 group-hover:scale-125" />
                <span className={`truncate transition-transform duration-200 group-hover:translate-x-1 ${hide}`}>{it.label}</span>
                {it.badge ? <span className={`ml-auto rounded-full bg-gold px-2 text-[11px] font-bold text-navy ${hide}`}>{it.badge}</span> : null}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3 border-t border-white/10 p-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold font-bold text-navy">{name.charAt(0).toUpperCase()}</span>
          <div className={`min-w-0 text-sm ${hide}`}><p className="truncate font-medium">{name}</p><p className="text-xs text-gold">{role}</p></div>
        </div>
      </aside>
    </>
  );
}
