import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { idr } from "@/lib/utils";
import PrintButton from "@/components/PrintButton";
export const dynamic = "force-dynamic";
export default async function Invoice({ params }: { params: { code: string } }) {
  const b = await prisma.booking.findUnique({ where: { code: params.code }, include: { customer: true, details: { include: { room: { include: { type: true } } } }, payments: true } });
  if (!b) notFound();
  const nights = Math.round((+b.checkOut - +b.checkIn) / 864e5);
  const paid = b.payments.filter((p) => p.status === "PAID").reduce((s, p) => s + Number(p.amount), 0);
  return (
    <main className="mx-auto my-6 max-w-2xl space-y-4 bg-white p-8 shadow print:my-0 print:shadow-none">
      <div className="flex items-start justify-between border-b-4 border-gold pb-4">
        <div><h1 className="text-2xl font-bold tracking-widest text-navy">TE LUBADA <span className="text-gold">HOTEL</span></h1><p className="text-xs text-slate-500">Your Comfort, Our Priority</p></div>
        <div className="text-right text-sm"><p className="text-lg font-bold text-navy">INVOICE</p><p>{b.code}</p><p className="text-slate-500">{b.createdAt.toLocaleDateString("id-ID")}</p></div>
      </div>
      <div className="text-sm"><p className="text-slate-500">Ditagihkan kepada</p><p className="font-semibold">{b.customer.fullName}</p><p>{b.customer.phone}</p></div>
      <table className="w-full text-sm">
        <thead><tr className="border-b text-left text-slate-500"><th className="py-2">Kamar</th><th>Malam</th><th className="text-right">Harga / malam</th><th className="text-right">Jumlah</th></tr></thead>
        <tbody>{b.details.map((d) => <tr key={d.id} className="border-b"><td className="py-2">{d.room.type.name} — No. {d.room.number}<br /><span className="text-xs text-slate-500">{b.checkIn.toLocaleDateString("id-ID")} – {b.checkOut.toLocaleDateString("id-ID")}</span></td><td>{nights}</td><td className="text-right">{idr(d.price)}</td><td className="text-right">{idr(Number(d.price) * nights)}</td></tr>)}</tbody>
      </table>
      <div className="ml-auto w-64 space-y-1 text-sm">
        <p className="flex justify-between"><span>Subtotal</span>{idr(b.subtotal)}</p>
        <p className="flex justify-between"><span>Diskon</span>-{idr(b.discount)}</p>
        <p className="flex justify-between"><span>Pajak</span>{idr(b.tax)}</p>
        <p className="flex justify-between border-t pt-1 text-lg font-bold text-navy"><span>Total</span>{idr(b.total)}</p>
        <p className="flex justify-between"><span>Dibayar</span>{idr(paid)}</p>
        <p className={`text-right font-bold ${paid >= Number(b.total) ? "text-green-600" : "text-red-600"}`}>{paid >= Number(b.total) ? "LUNAS" : "BELUM LUNAS"}</p>
      </div>
      <p className="text-center text-xs text-slate-400">Terima kasih telah menginap di TE LUBADA HOTEL</p>
      <PrintButton />
    </main>
  );
}
