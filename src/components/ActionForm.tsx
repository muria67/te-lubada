"use client";
import { useRef } from "react";
import { toast } from "sonner";
type Act = (fd: FormData) => Promise<{ error?: string }>;
export default function ActionForm({ action, children, className, reset, ok = "Berhasil disimpan" }: { action?: Act; children: React.ReactNode; className?: string; reset?: boolean; ok?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  if (!action) return <form className={className}>{children}</form>;
  return (
    <form ref={ref} className={className} action={async (fd) => {
      try {
        const r = await action(fd);
        if (r.error) toast.error(r.error);
        else { toast.success(ok); if (reset) ref.current?.reset(); }
      } catch { toast.error("Terjadi kesalahan, coba lagi"); }
    }}>{children}</form>
  );
}
