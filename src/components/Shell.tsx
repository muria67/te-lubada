import CommandPalette from "@/components/CommandPalette";
import NotificationBell from "@/components/NotificationBell";
import Submit from "@/components/Submit";
import Sidebar from "@/components/Sidebar";
import ThemeToggle from "@/components/ThemeToggle";
import type { RoleName } from "@prisma/client";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_MENU, MANAGER_MENU, PETUGAS_MENU } from "@/lib/menus";
const ROLE_MENU: Record<string, string[]> = { ADMIN: ADMIN_MENU, MANAGER: MANAGER_MENU, PETUGAS: PETUGAS_MENU };
export function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="card-hover rounded-lg border-l-4 border-gold bg-white p-5 shadow"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-navy">{value}</p></div>;
}
const ROLE_LINKS: Record<string, Record<string, string>> = {
  ADMIN: { Pengguna: "/admin/users", Kamar: "/admin/rooms", "Tipe Kamar": "/admin/types", Pelanggan: "/admin/customers", Fasilitas: "/admin/facilities", Pengaturan: "/admin/settings", "Activity Log": "/admin/logs", Backup: "/admin/backup", "Metode Pembayaran": "/admin/payments", Booking: "/petugas/bookings", Pembayaran: "/petugas/bookings" },
  MANAGER: { Komplain: "/manager/complaints", Refund: "/manager/refunds", Laporan: "/manager/finance", "Harga Kamar": "/manager/pricing", Promo: "/manager/pricing", Ulasan: "/manager/reviews", "Performa Petugas": "/manager/performance", Pelanggan: "/manager/customers", Booking: "/manager/bookings" },
  PETUGAS: { Booking: "/petugas/bookings", "Booking Manual": "/petugas/manual", Invoice: "/petugas/bookings", Housekeeping: "/petugas/housekeeping", "Kalender Kamar": "/petugas/calendar", Komplain: "/petugas/complaints", "Status Kamar": "/petugas/rooms", Pelanggan: "/petugas/customers", Pembayaran: "/petugas/bookings", "Check-in / out": "/petugas/bookings" },
};
const HOME: Record<string, string> = { ADMIN: "/admin", MANAGER: "/manager", PETUGAS: "/petugas" };
export default async function Shell({ title, menu, links = {}, children }: { title: string; menu: string[]; links?: Record<string, string>; children: React.ReactNode }) {
  const u = (await auth())?.user as { name?: string | null; role?: string } | undefined;
  const role = u?.role ?? "";
  const all: Record<string, string> = { ...ROLE_LINKS[role], ...links, Dashboard: HOME[role] ?? "/dashboard", Notifikasi: "/notifications" };
  const unread = role ? await prisma.notification.count({ where: { read: false, OR: [{ forRole: role as RoleName }, { forRole: null }] } }) : 0;
  const seen = new Set<string>();
  const items: { label: string; href?: string; badge?: number }[] = [];
  for (const label of ["Dashboard", "Notifikasi", ...(ROLE_MENU[role] ?? menu)]) {
    const href = all[label];
    if (href) { if (seen.has(href)) continue; seen.add(href); }
    items.push({ label, href, badge: label === "Notifikasi" ? unread : undefined });
  }
  return (
    <div className="flex min-h-screen">
      <Sidebar items={items} name={u?.name ?? "User"} role={role} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between bg-white p-4 pl-14 shadow-sm md:pl-4">
          <h1 className="text-xl font-semibold text-navy">{title}</h1>
          <div className="flex items-center gap-2"><CommandPalette items={items.filter((i) => i.href).map((i) => ({ label: i.label, href: i.href as string }))} /><NotificationBell /><ThemeToggle /><form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}><Submit className="rounded-lg bg-navy px-3 py-1 text-sm text-white">Logout</Submit></form></div>
        </div>
        <div className="fade-in space-y-5 p-5">{children}</div>
      </div>
    </div>
  );
}
