import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const folders = await prisma.folder.findMany({
    where: { userId: session.user.id },
    include: { children: true },
    orderBy: { name: "asc" },
  });

  // Build tree: only return root-level folders, with nested children
  interface FolderNode {
    id: string;
    name: string;
    parentId: string | null;
    children: FolderNode[];
  }
  const buildTree = (parentId: string | null): FolderNode[] => {
    return folders
      .filter((f: { parentId: string | null }) => f.parentId === parentId)
      .map((f) => ({
        id: f.id,
        name: f.name,
        parentId: f.parentId,
        children: buildTree(f.id),
      }));
  };

  return NextResponse.json(buildTree(null));
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { name, parentId } = await request.json();
  const folder = await prisma.folder.create({
    data: {
      name: name || "新建文件夹",
      parentId: parentId || null,
      userId: session.user.id,
    },
  });

  return NextResponse.json(folder);
}
