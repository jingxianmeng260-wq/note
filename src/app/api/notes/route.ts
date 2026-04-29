import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 自动清理 30 天前已删除的笔记
async function cleanupOldDeletedNotes(userId: string) {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  await prisma.note.deleteMany({
    where: {
      userId,
      isDeleted: true,
      deletedAt: { lte: thirtyDaysAgo },
    },
  });
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get("folderId");
  const deleted = searchParams.get("deleted");
  const starred = searchParams.get("starred");
  const q = searchParams.get("q");
  const skip = parseInt(searchParams.get("skip") || "0", 10);
  const take = parseInt(searchParams.get("take") || "50", 10);

  const where: any = { userId: session.user.id };

  // 搜索模式：在所有笔记中搜索标题和内容
  // 查看回收站时自动清理过期笔记
  if (deleted === "true") {
    cleanupOldDeletedNotes(session.user.id);
  }

  if (q) {
    where.isDeleted = false;
    where.OR = [
      { title: { contains: q } },
      { content: { contains: q } },
    ];
  } else {
    if (deleted === "true") {
      where.isDeleted = true;
    } else {
      where.isDeleted = false;
      if (folderId) {
        where.folderId = folderId;
      } else if (searchParams.has("folderId") && folderId === "") {
        where.folderId = null;
      }
    }

    if (starred === "true") {
      where.isStarred = true;
    }
  }

  const [notes, total] = await Promise.all([
    prisma.note.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take,
      select: {
        id: true,
        title: true,
        isStarred: true,
        isDeleted: true,
        folderId: true,
        updatedAt: true,
        createdAt: true,
      },
    }),
    prisma.note.count({ where }),
  ]);

  return NextResponse.json({ notes, total, hasMore: skip + take < total });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { title, content, folderId } = await request.json();
  const note = await prisma.note.create({
    data: {
      title: title || "无标题笔记",
      content: content || "",
      folderId: folderId || null,
      userId: session.user.id,
    },
  });

  return NextResponse.json(note);
}
