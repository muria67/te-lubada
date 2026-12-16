import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import LoginCard from "@/components/LoginCard";
async function login(fd: FormData) {
  "use server";
  try { await signIn("credentials", { email: fd.get("email"), password: fd.get("password"), redirectTo: "/dashboard" }); }
  catch (e) { if (e instanceof AuthError) redirect("/login?error=1"); throw e; }
}
export default function Login({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-navy px-4 py-20 md:py-4">
      <Link href="/" className="absolute left-4 top-4 rounded-full border border-gold/60 px-4 py-2 text-sm text-gold transition hover:bg-gold hover:text-navy active:scale-95">← Kembali ke beranda</Link>
      <LoginCard action={login} error={!!searchParams.error} />
    </main>
  );
}
