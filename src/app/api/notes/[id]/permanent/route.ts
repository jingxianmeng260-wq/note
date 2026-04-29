import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const note = await prisma.note.findUnique({ where: { id } });

  if (!note || note.userId !== session.user.id) {
    return NextResponse.json({ error: "未找到笔记" }, { status: 404 });
  }

  if (!note.isDeleted) {
    return NextResponse.json({ error: "只能永久删除回收站中的笔记" }, { status: 400 });
  }

  await prisma.note.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
