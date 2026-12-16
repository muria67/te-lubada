"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); try { localStorage.setItem("tlh-theme", n ? "dark" : "light"); } catch {} };
  return <button onClick={toggle} title="Mode gelap / terang" className="rounded-lg p-2 hover:bg-slate-100">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
