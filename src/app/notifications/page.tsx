import { redirect } from "next/navigation";
import type { RoleName } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import ActionForm from "@/components/ActionForm";
import Submit from "@/components/Submit";
import { markAllRead } from "@/actions/ops";
export const dynamic = "force-dynamic";
export default async function Notifications() {
  const role = ((await auth())?.user as { role?: string } | undefined)?.role;
  if (!role) redirect("/login");
  const list = await prisma.notification.findMany({ where: { OR: [{ forRole: role as RoleName }, { forRole: null }] }, orderBy: { id: "desc" }, take: 50 });
  return (
    <Shell title="Notifikasi" menu={[]}>
      <ActionForm action={markAllRead} ok="Semua ditandai dibaca"><Submit className="rounded-lg bg-navy px-4 py-2 text-sm text-white">Tandai semua dibaca</Submit></ActionForm>
      {list.length === 0 && <p className="rounded-lg bg-white p-6 text-center text-slate-400 shadow">Belum ada notifikasi.</p>}
      {list.map((n) => (
        <div key={n.id} className={`card-hover rounded-lg bg-white p-4 shadow ${n.read ? "opacity-60" : "border-l-4 border-gold"}`}>
          <p className="font-semibold text-navy">{n.title}</p><p className="text-sm">{n.body}</p><p className="text-xs text-slate-400">{n.createdAt.toLocaleString("id-ID")}</p>
        </div>
      ))}
    </Shell>
  );
}
