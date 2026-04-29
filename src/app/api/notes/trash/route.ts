import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  // 永久删除该用户回收站中的所有笔记
  const result = await prisma.note.deleteMany({
    where: {
      userId: session.user.id,
      isDeleted: true,
    },
  });

  return NextResponse.json({ success: true, deletedCount: result.count });
}
