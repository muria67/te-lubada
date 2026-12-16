import { prisma } from "@/lib/prisma";
import Shell, { Stat } from "@/components/Shell";
import { MANAGER_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Reviews() {
  const [list, agg] = await Promise.all([prisma.review.findMany({ include: { customer: true }, orderBy: { id: "desc" }, take: 50 }), prisma.review.aggregate({ _avg: { rating: true }, _count: true })]);
  return (
    <Shell title="Ulasan Pelanggan" menu={MANAGER_MENU}>
      <div className="grid gap-4 md:grid-cols-2"><Stat label="Rating rata-rata" value={agg._avg.rating ? `★ ${agg._avg.rating.toFixed(1)}` : "-"} /><Stat label="Jumlah ulasan" value={agg._count} /></div>
      {list.map((r) => <div key={r.id} className="card-hover rounded-lg bg-white p-4 shadow"><p className="text-gold-600">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} <span className="text-sm text-slate-600">{r.customer.fullName}</span></p><p className="text-sm">{r.comment}</p></div>)}
    </Shell>
  );
}
