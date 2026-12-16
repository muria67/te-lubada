import { requestRefund } from "@/actions/finance";
import Submit from "@/components/Submit";
import ActionForm from "@/components/ActionForm";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { bookingAction } from "@/actions/booking";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
const menu = ["Booking", "Booking Manual", "Pelanggan", "Check-in / out", "Status Kamar", "Pembayaran", "Invoice", "Housekeeping", "Komplain", "Kalender Kamar"];
function Btn({ id, op, label, cls = "bg-navy" }: { id: number; op: string; label: string; cls?: string }) {
  return <ActionForm action={bookingAction}><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value={op} /><Submit className={`rounded px-2 py-1 text-xs text-white ${cls}`}>{label}</Submit></ActionForm>;
}
export default async function Bookings({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const list = await prisma.booking.findMany({
    where: q ? { OR: [{ code: { contains: q } }, { customer: { fullName: { contains: q } } }] } : {},
    include: { customer: true, payments: true, details: { include: { room: true } } }, orderBy: { id: "desc" }, take: 50,
  });
  return (
    <Shell links={{ Booking: "/petugas/bookings" }} title="Daftar Booking" menu={menu}>
      <ActionForm className="flex gap-2"><input name="q" defaultValue={q} placeholder="Cari kode / nama pelanggan" className="w-72 rounded border p-2" /><Submit className="rounded bg-gold px-4 font-semibold text-navy">Cari</Submit></ActionForm>
      <div className="space-y-3">
        {list.length === 0 && <p className="text-slate-400">Tidak ada booking.</p>}
        {list.map((b) => {
          const paid = b.payments.some((p) => p.status === "PAID");
          return (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-4 shadow">
              <div className="text-sm">
                <p className="font-semibold text-navy">{b.code} — {b.customer.fullName} ({b.customer.phone})</p>
                <p>Kamar {b.details.map((d) => d.room.number).join(", ")} · {b.checkIn.toLocaleDateString("id-ID")} → {b.checkOut.toLocaleDateString("id-ID")}</p>
                <p>{idr(b.total)} · <b>{b.status}</b> · {paid ? "LUNAS" : "Belum bayar"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a href={`/petugas/invoice/${b.code}`} target="_blank" className="rounded-lg border border-navy px-2 py-1 text-xs text-navy hover:bg-navy hover:text-white">Invoice</a>
                {b.status === "PENDING" && <Btn id={b.id} op="confirm" label="Konfirmasi" />}
                {["PENDING", "CONFIRMED"].includes(b.status) && <Btn id={b.id} op="checkin" label="Check-in" cls="bg-green-600" />}
                {b.status === "CHECKED_IN" && <Btn id={b.id} op="checkout" label="Check-out" cls="bg-orange-600" />}
                {["PENDING", "CONFIRMED"].includes(b.status) && <Btn id={b.id} op="cancel" label="Batalkan" cls="bg-red-600" />}
                {b.payments.filter((x) => x.status === "UNPAID").map((x) => <span key={x.id} className="text-xs text-amber-600">Pelanggan pilih {x.method}{x.proofUrl ? <> · <a href={x.proofUrl} target="_blank" className="underline">lihat bukti</a></> : ""}</span>)}
                {paid && b.status !== "COMPLETED" && <ActionForm action={requestRefund} ok="Refund diajukan ke Manager"><input type="hidden" name="bookingId" value={b.id} /><Submit className="rounded-lg bg-slate-500 px-2 py-1 text-xs text-white">Ajukan Refund</Submit></ActionForm>}
                {b.payments.some((x) => x.status === "REFUND_REQUESTED") && <span className="text-xs text-amber-600">Refund menunggu Manager</span>}
                {!paid && b.status !== "CANCELLED" && !b.payments.some((x) => x.status === "REFUND_REQUESTED" || x.status === "REFUNDED") && (
                  <ActionForm action={bookingAction} className="flex gap-1">
                    <input type="hidden" name="id" value={b.id} /><input type="hidden" name="op" value="pay" />
                    <select name="method" defaultValue={b.payments.find((x) => x.status === "UNPAID")?.method} className="rounded border text-xs"><option value="CASH">Cash</option><option value="BANK_TRANSFER">Transfer</option><option value="QRIS">QRIS</option></select>
                    <input name="proofUrl" placeholder="URL bukti (opsional)" className="w-32 rounded border text-xs" /><Submit className="rounded bg-gold px-2 py-1 text-xs font-semibold text-navy">Bayar</Submit>
                  </ActionForm>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
