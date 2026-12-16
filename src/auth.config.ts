import type { NextAuthConfig } from "next-auth";
const areas: Record<string, string> = { "/admin": "ADMIN", "/manager": "MANAGER", "/petugas": "PETUGAS" };
export default {
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const role = (auth?.user as { role?: string } | undefined)?.role;
      const p = request.nextUrl.pathname;
      if (p.startsWith("/dashboard") || p.startsWith("/notifications")) return !!auth;
      for (const [prefix, r] of Object.entries(areas)) if (p.startsWith(prefix)) return role === r || (prefix === "/petugas" && role === "ADMIN");
      return true;
    },
    jwt({ token, user }) { if (user) token.role = (user as { role?: string }).role; return token; },
    session({ session, token }) { (session.user as { role?: unknown }).role = token.role; return session; },
  },
} satisfies NextAuthConfig;
