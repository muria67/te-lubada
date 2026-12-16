"use client";
import { useFormStatus } from "react-dom";
export default function Submit({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${className} inline-flex items-center justify-center gap-1 transition active:scale-95 disabled:opacity-60`}>
      {pending && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
