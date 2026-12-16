import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { ADMIN_MENU } from "@/lib/menus";
export const dynamic = "force-dynamic";
export default async function Logs({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1)), take = 30;
  const [logs, total] = await Promise.all([prisma.activityLog.findMany({ skip: (page - 1) * take, take, orderBy: { id: "desc" }, include: { user: true } }), prisma.activityLog.count()]);
  const pages = Math.max(1, Math.ceil(total / take));
  return (
    <Shell title="Activity Log" menu={ADMIN_MENU}>
      <div className="rounded-lg bg-white p-4 shadow">{logs.map((l) => <p key={l.id} className="border-b py-1 text-sm">{l.createdAt.toLocaleString("id-ID")} — <b>{l.user?.name ?? "-"}</b> — {l.action}{l.entity ? ` (${l.entity} #${l.entityId})` : ""}</p>)}</div>
      <div className="flex items-center gap-3 text-sm">
        {page > 1 && <Link href={`/admin/logs?page=${page - 1}`} className="rounded bg-navy px-3 py-1 text-white">← Sebelumnya</Link>}
        <span>Halaman {page} / {pages}</span>
        {page < pages && <Link href={`/admin/logs?page=${page + 1}`} className="rounded bg-navy px-3 py-1 text-white">Berikutnya →</Link>}
      </div>
    </Shell>
  );
}
