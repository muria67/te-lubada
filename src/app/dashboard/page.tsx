import { redirect } from "next/navigation";
import { auth } from "@/auth";
export default async function Dashboard() {
  const role = (await auth())?.user as { role?: string } | undefined;
  redirect(role?.role === "ADMIN" ? "/admin" : role?.role === "MANAGER" ? "/manager" : role?.role === "PETUGAS" ? "/petugas" : "/login");
}
