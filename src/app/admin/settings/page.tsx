import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { saveSettings } from "@/actions/admin";
import { ADMIN_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Settings() {
  const cfg = Object.fromEntries((await prisma.hotelSetting.findMany()).map((s) => [s.key, s.value]));
  const f = (k: string, label: string, def = "") => <label className="block text-sm">{label}<input name={k} defaultValue={cfg[k] ?? def} className="mt-1 w-full rounded border p-2" /></label>;
  return (
    <Shell title="Pengaturan Website" menu={ADMIN_MENU}>
      <ActionForm action={saveSettings} ok="Pengaturan disimpan" className="max-w-lg space-y-3 rounded-lg bg-white p-5 shadow">
        {f("hotel_name", "Nama hotel", "TE LUBADA HOTEL")}{f("phone", "Telepon")}{f("address", "Alamat")}{f("tax_rate", "Pajak (%)", "11")}
        <Submit className="rounded-lg bg-gold px-5 py-2 font-semibold text-navy">Simpan</Submit>
      </ActionForm>
    </Shell>
  );
}
