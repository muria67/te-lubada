import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { PETUGAS_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
const color: Record<string, string> = { CHECKED_IN: "bg-navy", CONFIRMED: "bg-gold", PENDING: "bg-amber-300" };
export default async function Calendar() {
  const now = new Date(), days = 14;
  const startMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const cols = Array.from({ length: days }, (_, i) => new Date(startMs + i * 864e5));
  const [rooms, details] = await Promise.all([
    prisma.room.findMany({ orderBy: { number: "asc" } }),
    prisma.bookingDetail.findMany({ where: { active: true, checkIn: { lt: new Date(startMs + days * 864e5) }, checkOut: { gt: new Date(startMs) }, booking: { status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] } } }, include: { booking: { include: { customer: true } } } }),
  ]);
  return (
    <Shell title="Kalender Kamar (14 hari)" menu={PETUGAS_MENU}>
      <div className="flex gap-4 text-xs"><span><i className="mr-1 inline-block h-3 w-3 rounded bg-navy" />Check-in</span><span><i className="mr-1 inline-block h-3 w-3 rounded bg-gold" />Confirmed</span><span><i className="mr-1 inline-block h-3 w-3 rounded bg-amber-300" />Pending</span></div>
      <div className="overflow-x-auto rounded-lg bg-white p-3 shadow">
        <table className="w-full border-separate border-spacing-1 text-center text-xs">
          <thead><tr><th className="text-left">Kamar</th>{cols.map((c) => <th key={+c} className="font-normal text-slate-500">{c.getUTCDate()}/{c.getUTCMonth() + 1}</th>)}</tr></thead>
          <tbody>{rooms.map((r) => (
            <tr key={r.id}><td className="whitespace-nowrap text-left font-semibold text-navy">{r.number}</td>
              {cols.map((c) => {
                const d = details.find((x) => x.roomId === r.id && +x.checkIn <= +c && +x.checkOut > +c);
                return <td key={+c} title={d ? `${d.booking.code} — ${d.booking.customer.fullName}` : "Kosong"} className={`h-6 min-w-[28px] rounded ${d ? color[d.booking.status] : "bg-slate-100"}`} />;
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </Shell>
  );
}
