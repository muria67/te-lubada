import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import authConfig from "./auth.config";
export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [Credentials({
    async authorize(c) {
      const u = await prisma.user.findUnique({ where: { email: String(c.email) }, include: { role: true } });
      if (!u || !u.active || !(await bcrypt.compare(String(c.password), u.passwordHash))) return null;
      await prisma.activityLog.create({ data: { userId: u.id, action: "LOGIN" } });
      return { id: String(u.id), name: u.name, email: u.email, role: u.role.name };
    },
  })],
});
