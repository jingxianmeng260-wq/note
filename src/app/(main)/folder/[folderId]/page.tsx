"use client";

import { Sidebar } from "@/components/sidebar";
import { NoteList } from "@/components/note-list";
import { Button } from "@/components/ui/button";
import { PenLine } from "lucide-react";
import { useParams } from "next/navigation";

export default function FolderPage() {
  const params = useParams();
  const folderId = params?.folderId as string;

  return (
    <div className="flex h-screen">
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>
      <div className="w-72 max-w-xs shrink-0 border-r h-full">
        <NoteList folderId={folderId} />
      </div>
      <div className="flex-1 flex items-center justify-center bg-muted/20">
        <div className="text-center space-y-4">
          <PenLine className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground text-sm">选择或创建一篇笔记开始写作</p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const res = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ folderId }),
              });
              if (res.ok) {
                const note = await res.json();
                window.location.href = `/note/${note.id}`;
              }
            }}
          >
            新建笔记
          </Button>
        </div>
      </div>
    </div>
  );
}
