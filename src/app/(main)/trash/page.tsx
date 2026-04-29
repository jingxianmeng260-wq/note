"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "@/components/sidebar";
import { NoteList } from "@/components/note-list";
import { Button } from "@/components/ui/button";
import { Trash2, TrashIcon } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

export default function TrashPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [emptying, setEmptying] = useState(false);

  const handleEmptyTrash = useCallback(async () => {
    setEmptying(true);
    try {
      const res = await fetch("/api/notes/trash", { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        toast.success(`已永久删除 ${data.deletedCount} 条笔记`);
        setRefreshKey((k) => k + 1);
      } else {
        toast.error("清空回收站失败");
      }
    } catch {
      toast.error("清空回收站失败");
    } finally {
      setEmptying(false);
    }
  }, []);

  return (
    <div className="flex h-screen">
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>
      <div className="w-72 max-w-xs shrink-0 border-r h-full flex flex-col">
        <div className="p-3 border-b flex items-center justify-between">
          <h2 className="text-sm font-semibold">回收站</h2>
          <Dialog>
            <DialogTrigger>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive">
                <TrashIcon className="h-3 w-3 mr-1" />
                清空
              </Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>清空回收站</DialogTitle>
                <DialogDescription>
                  此操作将永久删除回收站中的所有笔记，此操作不可撤销。
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose>
                  <Button variant="outline" size="sm">取消</Button>
                </DialogClose>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleEmptyTrash}
                  disabled={emptying}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  {emptying ? "删除中..." : "确认清空"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <div className="flex-1 overflow-hidden">
          <NoteList showTrash key={refreshKey} />
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-muted/20">
        <div className="text-center space-y-4">
          <Trash2 className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground text-sm">回收站中的笔记将在 30 天后自动清除</p>
        </div>
      </div>
    </div>
  );
}
