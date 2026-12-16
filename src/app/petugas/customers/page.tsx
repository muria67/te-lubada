import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { createCustomer } from "@/actions/ops";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Customers() {
  const list = await prisma.customer.findMany({ orderBy: { id: "desc" }, take: 50, include: { _count: { select: { bookings: true } } } });
  return (
    <Shell title="Daftarkan Pelanggan" menu={PETUGAS_MENU}>
      <ActionForm reset action={createCustomer} ok="Pelanggan terdaftar" className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="fullName" required placeholder="Nama lengkap" className="rounded border p-2" /><input name="phone" required placeholder="Telepon" className="rounded border p-2" />
        <input name="email" type="email" placeholder="Email" className="rounded border p-2" /><input name="address" placeholder="Alamat" className="rounded border p-2" />
        <Submit className="rounded-lg bg-gold font-semibold text-navy">Daftarkan</Submit>
      </ActionForm>
      {list.map((c) => <div key={c.id} className="card-hover flex justify-between rounded-lg bg-white p-3 text-sm shadow"><span><b className="text-navy">{c.fullName}</b> — {c.phone}{c.email ? ` — ${c.email}` : ""}</span><span className="text-slate-500">{c._count.bookings}× booking</span></div>)}
    </Shell>
  );
}
