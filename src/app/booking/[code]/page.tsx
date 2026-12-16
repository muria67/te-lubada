import PayPanel from "@/components/PayPanel";
import Submit from "@/components/Submit";
import { cancelByCode } from "@/actions/public";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { idr } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Confirm({ params }: { params: { code: string } }) {
  const b = await prisma.booking.findUnique({ where: { code: params.code }, include: { customer: true, details: { include: { room: { include: { type: true } } } }, payments: true } });
  if (!b) notFound();
  const qr = await QRCode.toDataURL(b.code);
  const paid = b.payments.some((p) => p.status === "PAID");
  const cfg = Object.fromEntries((await prisma.hotelSetting.findMany()).map((s) => [s.key, s.value]));
  const unpaid = b.payments.find((p) => p.status === "UNPAID");
  const qrisQr = await QRCode.toDataURL(`TLH-PAY|${b.code}|${Number(b.total)}`);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-5">
      <div className="rounded-lg border-t-4 border-gold bg-white p-6 text-center shadow">
        <h1 className="text-2xl font-bold text-navy">Booking Berhasil</h1>
        <p className="mt-1 text-3xl font-bold tracking-widest text-gold-600">{b.code}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR booking" className="mx-auto my-3 h-40 w-40" />
        <p>{b.customer.fullName}</p>
        {b.details.map((d) => <p key={d.id} className="text-sm text-slate-600">{d.room.type.name} — No. {d.room.number}</p>)}
        <p className="text-sm text-slate-600">{b.checkIn.toLocaleDateString("id-ID")} – {b.checkOut.toLocaleDateString("id-ID")}</p>
        <p className="mt-2 text-sm">Subtotal {idr(b.subtotal)} · Diskon {idr(b.discount)} · Pajak {idr(b.tax)}</p>
        <p className="text-xl font-bold text-navy">Total {idr(b.total)}</p>
        <p className="mt-2 text-sm">Status: <b>{b.status}</b> · Pembayaran: <b>{paid ? "LUNAS" : unpaid ? "MENUNGGU KONFIRMASI" : "BELUM BAYAR"}</b></p>
        
        {["PENDING", "CONFIRMED"].includes(b.status) && !paid && <form action={cancelByCode} className="mt-3"><input type="hidden" name="code" value={b.code} /><Submit className="rounded-lg border border-red-500 px-3 py-1 text-sm text-red-600">Batalkan Booking</Submit></form>}
        {b.status === "COMPLETED" && <Link href={`/review?code=${b.code}`} className="mt-2 inline-block text-sm text-gold-600 underline">Beri ulasan</Link>}
      </div>
      {!paid && ["PENDING", "CONFIRMED"].includes(b.status) && <PayPanel code={b.code} total={idr(b.total)} methods={{ cash: cfg.pay_cash !== "0", transfer: cfg.pay_transfer !== "0", qris: cfg.pay_qris !== "0" }} bank={{ name: cfg.bank_name ?? "", account: cfg.bank_account ?? "", holder: cfg.bank_holder ?? "" }} qr={qrisQr} qrisImage={cfg.qris_image ?? ""} current={unpaid ? { method: unpaid.method, proofUrl: unpaid.proofUrl } : null} />}
      <Link href="/" className="block text-center text-sm text-gold-600">Kembali ke beranda</Link>
    </main>
  );
}
