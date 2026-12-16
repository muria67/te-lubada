"use client";
import { useState } from "react";
import { toast } from "sonner";
import Submit from "@/components/Submit";
const PASSWORD = "Password123!";
const ACCOUNTS = [
  { role: "Admin", email: "admin@telubada.com", desc: "Kelola pengguna, kamar, pengaturan" },
  { role: "Manager", email: "manager@telubada.com", desc: "Laporan, harga, refund, ulasan" },
  { role: "Petugas", email: "petugas@telubada.com", desc: "Booking, check-in/out, pembayaran" },
];
export default function LoginCard({ action, error }: { action: (fd: FormData) => void | Promise<void>; error?: boolean }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <form action={action} className="fade-in space-y-4 rounded-lg bg-white p-8 shadow-xl">
        <h1 className="text-center text-2xl font-bold text-navy">TE LUBADA <span className="text-gold">HOTEL</span></h1>
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-600">Email atau password salah.</p>}
        <input name="email" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded border p-2" />
        <input name="password" type="password" required placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full rounded border p-2" />
        <Submit className="w-full rounded bg-gold py-2 font-semibold text-navy">Masuk</Submit>
      </form>
      <div className="fade-in rounded-lg border border-white/15 bg-white/10 p-6 text-white backdrop-blur">
        <p className="font-semibold text-gold">Akun</p>
        <p className="text-xs text-slate-300">Klik salah satu akun untuk mengisi form otomatis.</p>
        {ACCOUNTS.map((a) => (
          <button key={a.role} type="button" onClick={() => { setEmail(a.email); setPw(PASSWORD); toast.success(`Akun ${a.role} terisi, tekan Masuk`); }}
            className="mt-3 block w-full rounded-lg border border-white/20 p-3 text-left transition hover:border-gold hover:bg-white/10 active:scale-95">
            <b>{a.role}</b>
            <span className="mt-1 block text-sm">Email: {a.email}</span>
            <span className="block text-sm">Password: {PASSWORD}</span>
            <span className="block text-xs text-slate-300">{a.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
