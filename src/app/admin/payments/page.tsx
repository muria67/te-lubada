import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { savePaymentMethods, uploadQris } from "@/actions/admin";
import { ADMIN_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Payments() {
  const cfg = Object.fromEntries((await prisma.hotelSetting.findMany()).map((s) => [s.key, s.value]));
  const on = (k: string) => cfg[k] !== "0";
  const box = (k: string, label: string) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={on(k)} />{label}</label>;
  const f = (k: string, label: string) => <label className="block text-sm">{label}<input name={k} defaultValue={cfg[k] ?? ""} className="mt-1 w-full rounded border p-2" /></label>;
  return (
    <Shell title="Metode Pembayaran" menu={ADMIN_MENU}>
      <ActionForm action={savePaymentMethods} ok="Metode pembayaran disimpan" className="max-w-lg space-y-3 rounded-lg bg-white p-5 shadow">
        <p className="font-semibold text-navy">Metode yang tersedia untuk pelanggan</p>
        {box("pay_cash", "Cash (bayar di hotel)")}{box("pay_transfer", "Transfer Bank")}{box("pay_qris", "QRIS")}
        <hr />
        {f("bank_name", "Nama bank")}{f("bank_account", "Nomor rekening")}{f("bank_holder", "Atas nama")}
        <Submit className="rounded-lg bg-gold px-5 py-2 font-semibold text-navy">Simpan</Submit>
      </ActionForm>
      <ActionForm reset action={uploadQris} ok="Gambar QRIS disimpan" className="max-w-lg space-y-2 rounded-lg bg-white p-5 shadow">
        <p className="font-semibold text-navy">Gambar QRIS hotel</p>
        {cfg.qris_image && <img src={cfg.qris_image} alt="QRIS" className="h-40 w-40 rounded border object-contain" />}
        <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required />
        <Submit className="rounded-lg bg-navy px-4 py-2 text-white">Unggah QRIS</Submit>
        <p className="text-xs text-slate-500">Unggah gambar QRIS merchant hotel Anda. Gambar ini yang dilihat pelanggan saat memilih QRIS.</p>
      </ActionForm>
    </Shell>
  );
}
