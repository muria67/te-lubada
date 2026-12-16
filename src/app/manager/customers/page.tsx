import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import Submit from "@/components/Submit";
import { MANAGER_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Customers({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const list = await prisma.customer.findMany({
    where: q ? { OR: [{ fullName: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } }] } : {},
    include: { _count: { select: { bookings: true } } }, orderBy: { id: "desc" }, take: 100,
  });
  return (
    <Shell title="Data Pelanggan" menu={MANAGER_MENU}>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Cari nama / telepon / email" className="w-72 rounded border p-2" /><Submit className="rounded-lg bg-gold px-4 font-semibold text-navy">Cari</Submit></form>
      {list.length === 0 && <p className="text-slate-400">Tidak ada pelanggan.</p>}
      {list.map((c) => <div key={c.id} className="card-hover flex justify-between rounded-lg bg-white p-3 text-sm shadow"><span><b className="text-navy">{c.fullName}</b> — {c.phone}{c.email ? ` — ${c.email}` : ""}</span><span className="text-slate-500">{c._count.bookings}× booking</span></div>)}
    </Shell>
  );
}
