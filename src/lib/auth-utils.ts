import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function registerUser(email: string, password: string, name?: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("该邮箱已被注册");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: {
      email,
      passwordHash,
      name: name || email.split("@")[0],
    },
  });
}
