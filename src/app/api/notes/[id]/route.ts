import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function extractTitle(html: string): string {
  // Extract first text content from HTML as preview
  const text = html.replace(/<[^>]*>/g, "").trim();
  return text.slice(0, 50) || "无标题笔记";
}

export async function GET(
  request: Request,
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

  return NextResponse.json(note);
}

export async function PATCH(
  request: Request,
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

  const body = await request.json();

  // If content is updated, auto-extract title from content
  const data: any = { ...body };
  if (body.content !== undefined) {
    data.title = extractTitle(body.content) || note.title;
  }
  if (body.isDeleted === false) {
    data.deletedAt = null;
  }
  if (body.isDeleted === true) {
    data.deletedAt = new Date();
  }

  const updated = await prisma.note.update({ where: { id }, data });

  return NextResponse.json(updated);
}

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

  // Soft delete
  await prisma.note.update({
    where: { id },
    data: { isDeleted: true, deletedAt: new Date() },
  });

  return NextResponse.json({ success: true });
}
