import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Submit from "@/components/Submit";
async function find(fd: FormData) {
  "use server";
  const code = String(fd.get("code") ?? "").trim().toUpperCase();
  const b = await prisma.booking.findUnique({ where: { code } });
  redirect(b ? `/booking/${code}` : "/cek?error=1");
}
export default function Cek({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="mx-auto max-w-md space-y-4 p-5">
      <Link href="/" className="text-sm text-gold-600">← TE LUBADA HOTEL</Link>
      <form action={find} className="fade-in space-y-3 rounded-lg border-t-4 border-gold bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-navy">Cek Booking</h1>
        {searchParams.error && <p className="rounded bg-red-50 p-2 text-sm text-red-600">Kode booking tidak ditemukan.</p>}
        <input name="code" required placeholder="Kode booking (TLH-…)" className="w-full rounded border p-2" />
        <Submit className="w-full rounded-lg bg-gold py-2 font-semibold text-navy">Cari</Submit>
      </form>
    </main>
  );
}
