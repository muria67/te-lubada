"use client";
import { useState } from "react";
import { toast } from "sonner";
import ActionForm from "./ActionForm";
import Submit from "./Submit";
import { choosePayment, reportQris, uploadProof } from "@/actions/public";
type M = "CASH" | "BANK_TRANSFER" | "QRIS";
type Props = { code: string; total: string; methods: { cash: boolean; transfer: boolean; qris: boolean }; bank: { name: string; account: string; holder: string }; qr: string; qrisImage: string; current: { method: string; proofUrl: string | null } | null };
export default function PayPanel({ code, total, methods, bank, qr, qrisImage, current }: Props) {
  const [m, setM] = useState<M | null>((current?.method as M) ?? null);
  const opts = ([["CASH", "💵 Cash di Hotel", methods.cash], ["BANK_TRANSFER", "🏦 Transfer Bank", methods.transfer], ["QRIS", "📱 QRIS", methods.qris]] as [M, string, boolean][]).filter((o) => o[2]);
  return (
    <div className="fade-in space-y-4 rounded-lg border-t-4 border-gold bg-white p-5 shadow">
      <div><h2 className="text-lg font-bold text-navy">Pilih Metode Pembayaran</h2><p className="text-sm text-slate-500">Total yang harus dibayar: <b>{total}</b></p></div>
      {opts.length === 0 && <p className="text-sm text-slate-500">Silakan hubungi resepsionis untuk pembayaran.</p>}
      <div className="grid gap-2 sm:grid-cols-3">{opts.map(([k, label]) => <button key={k} onClick={() => setM(k)} className={`rounded-lg border p-3 text-sm transition active:scale-95 ${m === k ? "border-gold bg-gold/20 font-semibold ring-2 ring-gold/50" : "hover:bg-slate-50"}`}>{label}</button>)}</div>
      {m === "CASH" && (
        <ActionForm action={choosePayment} ok="Metode Cash dipilih" className="fade-in space-y-2 text-sm">
          <input type="hidden" name="code" value={code} /><input type="hidden" name="method" value="CASH" />
          <p>Bayar langsung di resepsionis saat check-in dengan menunjukkan kode booking.</p>
          <Submit className="rounded-lg bg-navy px-4 py-2 text-white">Pilih Cash</Submit>
        </ActionForm>
      )}
      {m === "BANK_TRANSFER" && (
        <div className="fade-in space-y-3 text-sm">
          {bank.account ? (
            <div className="rounded-lg bg-slate-50 p-3">
              <p>{bank.name || "Bank"} a.n. <b>{bank.holder}</b></p>
              <p className="flex items-center gap-2 text-lg font-bold tracking-wider text-navy">{bank.account}
                <button onClick={() => { navigator.clipboard?.writeText(bank.account); toast.success("Nomor rekening disalin"); }} className="rounded border px-2 py-0.5 text-xs font-normal">Salin</button></p>
            </div>
          ) : <p className="rounded bg-amber-50 p-2 text-amber-700">Nomor rekening belum diatur. Hubungi resepsionis.</p>}
          <ActionForm reset action={uploadProof} ok="Bukti transfer terkirim" className="space-y-2">
            <input type="hidden" name="code" value={code} />
            <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required />
            <Submit className="rounded-lg bg-navy px-4 py-2 text-white">Kirim Bukti Transfer</Submit>
          </ActionForm>
          {current?.proofUrl && <p className="text-green-600">✓ Bukti sudah terkirim, menunggu verifikasi petugas.</p>}
        </div>
      )}
      {m === "QRIS" && (
        <div className="fade-in space-y-2 text-center text-sm">
          <img src={qrisImage || qr} alt="QRIS" className="mx-auto h-48 w-48 rounded-lg border object-contain p-1" />
          <p>Scan QR dengan aplikasi e-wallet / m-banking, bayar <b>{total}</b>, lalu tekan tombol di bawah. Petugas akan memverifikasi pembayaran Anda.</p>
          <ActionForm action={reportQris} ok="Terima kasih, pembayaran sedang diverifikasi">
            <input type="hidden" name="code" value={code} />
            <Submit className="rounded-lg bg-gold px-4 py-2 font-semibold text-navy">Saya Sudah Membayar</Submit>
          </ActionForm>
          {current?.method === "QRIS" && <p className="text-green-600">✓ Menunggu verifikasi petugas.</p>}
        </div>
      )}
    </div>
  );
}
