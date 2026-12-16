import "./globals.css";
import { Toaster } from "sonner";
export const metadata = { title: "TE LUBADA HOTEL", description: "Your Comfort, Our Priority" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("tlh-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} /></head><body>{children}<Toaster richColors position="top-right" /></body></html>;
}
