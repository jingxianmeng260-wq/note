import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true } });
  console.log("Users count:", users.length);
  for (const u of users) console.log(`  - ${u.email} (${u.name || "no name"})`);
}
main().catch(console.error).finally(() => prisma.$disconnect());
