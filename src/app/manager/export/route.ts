import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
type Cell = string | number | null | undefined;
const csv = (rows: Cell[][]) => "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
export async function GET(req: Request) {
  const role = ((await auth())?.user as { role?: string } | undefined)?.role;
  if (role !== "MANAGER") return new Response("Forbidden", { status: 403 });
  const type = new URL(req.url).searchParams.get("type") ?? "payments";
  let rows: Cell[][];
  if (type === "expenses") {
    const e = await prisma.expense.findMany({ orderBy: { spentAt: "desc" } });
    rows = [["Tanggal", "Judul", "Kategori", "Jumlah"], ...e.map((x) => [x.spentAt.toISOString().slice(0, 10), x.title, x.category, Number(x.amount)])];
  } else if (type === "bookings") {
    const b = await prisma.booking.findMany({ include: { customer: true }, orderBy: { id: "desc" } });
    rows = [["Kode", "Pelanggan", "Check-in", "Check-out", "Status", "Total"], ...b.map((x) => [x.code, x.customer.fullName, x.checkIn.toISOString().slice(0, 10), x.checkOut.toISOString().slice(0, 10), x.status, Number(x.total)])];
  } else {
    const p = await prisma.payment.findMany({ include: { booking: true }, orderBy: { id: "desc" } });
    rows = [["Booking", "Metode", "Jumlah", "Status", "Tanggal bayar"], ...p.map((x) => [x.booking.code, x.method, Number(x.amount), x.status, x.paidAt?.toISOString().slice(0, 10)])];
  }
  return new Response(csv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}.csv"` } });
}
