import Shell from "@/components/Shell";
import { ADMIN_MENU } from "@/lib/menus";
export default function Backup() {
  return (
    <Shell title="Backup Database" menu={ADMIN_MENU}>
      <div className="max-w-lg space-y-3 rounded-lg bg-white p-5 shadow">
        <p className="text-sm">Unduh salinan seluruh data hotel (kamar, booking, pembayaran, pelanggan, dll.) dalam format JSON. Hash password tidak ikut diekspor.</p>
        <a href="/admin/backup/export" className="inline-block rounded-lg bg-gold px-5 py-2 font-semibold text-navy transition hover:brightness-110">Unduh Backup (.json)</a>
        <p className="text-xs text-slate-500">Untuk backup penuh termasuk akun, gunakan <code>mysqldump te_lubada &gt; backup.sql</code> di server.</p>
      </div>
    </Shell>
  );
}
