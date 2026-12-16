import Submit from "@/components/Submit";
import ActionForm from "@/components/ActionForm";
import { prisma } from "@/lib/prisma";
import Shell from "@/components/Shell";
import { createUser, toggleUser } from "@/actions/admin";
export const dynamic = "force-dynamic";
const menu = ["Pengguna", "Kamar", "Tipe Kamar", "Fasilitas", "Pelanggan", "Booking", "Pembayaran", "Pengaturan", "Activity Log", "Backup"];
export default async function Users({ searchParams }: { searchParams: { error?: string } }) {
  const [users, roles] = await Promise.all([prisma.user.findMany({ include: { role: true }, orderBy: { id: "asc" } }), prisma.role.findMany()]);
  return (
    <Shell title="Kelola Pengguna" menu={menu} links={{ Pengguna: "/admin/users", Kamar: "/admin/rooms" }}>
      {searchParams.error && <p className="rounded bg-red-50 p-3 text-red-600">{searchParams.error}</p>}
      <ActionForm reset action={createUser} className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-5">
        <input name="name" required placeholder="Nama" className="rounded border p-2" />
        <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
        <input name="password" type="password" required minLength={8} placeholder="Password (min 8)" className="rounded border p-2" />
        <select name="roleId" className="rounded border p-2">{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <Submit className="rounded bg-gold font-semibold text-navy">Buat Akun</Submit>
      </ActionForm>
      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between rounded-lg bg-white p-3 shadow">
            <p className="text-sm"><b className="text-navy">{u.name}</b> — {u.email} — {u.role.name} — {u.active ? "Aktif" : "Nonaktif"}</p>
            <ActionForm action={toggleUser}><input type="hidden" name="id" value={u.id} /><Submit className={`rounded px-3 py-1 text-sm text-white ${u.active ? "bg-red-600" : "bg-green-600"}`}>{u.active ? "Nonaktifkan" : "Aktifkan"}</Submit></ActionForm>
          </div>
        ))}
      </div>
    </Shell>
  );
}
