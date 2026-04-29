"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Star, FileText, MoreHorizontal, Trash2, Copy } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface Note {
  id: string;
  title: string;
  content: string;
  isStarred: boolean;
  updatedAt: string;
  folderId: string | null;
}

interface NoteListProps {
  folderId?: string;
  activeNoteId?: string;
  showTrash?: boolean;
  searchQuery?: string;
}

export function NoteList({ folderId, activeNoteId, showTrash, searchQuery }: NoteListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [notes, setNotes] = useState<Note[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchNotes = useCallback(async (append = false, skipFrom = 0) => {
    const params = new URLSearchParams();
    if (searchQuery) {
      params.set("q", searchQuery);
    } else if (showTrash) {
      params.set("deleted", "true");
    } else if (folderId) {
      params.set("folderId", folderId);
    }
    if (append) params.set("skip", String(skipFrom));
    params.set("take", "50");
    const res = await fetch(`/api/notes?${params}`);
    const data = await res.json();
    if (append) {
      setNotes((prev) => [...prev, ...data.notes]);
    } else {
      setNotes(data.notes);
    }
    setTotal(data.total);
    setHasMore(data.hasMore);
  }, [folderId, showTrash, searchQuery]);

  useEffect(() => {
    fetchNotes(false);
  }, [fetchNotes]);

  async function createNote() {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId: folderId || null }),
    });
    if (res.ok) {
      const note = await res.json();
      router.push(`/note/${note.id}`);
    }
  }

  async function deleteNote(id: string) {
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    fetchNotes();
  }

  async function duplicateNote(id: string) {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        folderId: note.folderId,
        title: `${note.title} (副本)`,
        content: note.content,
      }),
    });
    fetchNotes();
  }

  async function toggleStar(id: string) {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    await fetch(`/api/notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isStarred: !note.isStarred }),
    });
    fetchNotes();
  }

  async function restoreNote(id: string) {
    await fetch(`/api/notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDeleted: false }),
    });
    fetchNotes();
  }

  async function permanentDelete(id: string) {
    await fetch(`/api/notes/${id}/permanent`, { method: "DELETE" });
    fetchNotes();
  }

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const starredNotes = sortedNotes.filter((n) => n.isStarred && !showTrash);
  const regularNotes = sortedNotes.filter((n) => !n.isStarred || showTrash);

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          {showTrash ? "回收站" : "笔记"}
        </h2>
        {!showTrash && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={createNote}>
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {starredNotes.length > 0 && (
          <>
            <div className="text-xs text-muted-foreground px-2 py-1 font-medium">收藏</div>
            {starredNotes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                active={note.id === activeNoteId}
                showTrash={showTrash}
                onClick={() => router.push(`/note/${note.id}`)}
                onStar={() => toggleStar(note.id)}
                onDelete={() => deleteNote(note.id)}
                onDuplicate={() => duplicateNote(note.id)}
                onRestore={() => restoreNote(note.id)}
                onPermanentDelete={() => permanentDelete(note.id)}
              />
            ))}
            {regularNotes.length > 0 && (
              <div className="text-xs text-muted-foreground px-2 py-1 font-medium mt-1">其他</div>
            )}
          </>
        )}
        {regularNotes.map((note) => (
          <NoteItem
            key={note.id}
            note={note}
            active={note.id === activeNoteId}
            showTrash={showTrash}
            onClick={() => router.push(`/note/${note.id}`)}
            onStar={() => toggleStar(note.id)}
            onDelete={() => deleteNote(note.id)}
            onDuplicate={() => duplicateNote(note.id)}
            onRestore={() => restoreNote(note.id)}
            onPermanentDelete={() => permanentDelete(note.id)}
          />
        ))}
        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs mt-1"
            onClick={() => fetchNotes(true, notes.length)}
          >
            加载更多 ({notes.length}/{total})
          </Button>
        )}
        {notes.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-8">
            {showTrash ? "回收站为空" : "暂无笔记，点击 + 创建"}
          </p>
        )}
      </div>
    </div>
  );
}

function NoteItem({
  note,
  active,
  showTrash,
  onClick,
  onStar,
  onDelete,
  onDuplicate,
  onRestore,
  onPermanentDelete,
}: {
  note: Note;
  active: boolean;
  showTrash?: boolean;
  onClick: () => void;
  onStar: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onRestore: () => void;
  onPermanentDelete: () => void;
}) {
  const timeStr = format(new Date(note.updatedAt), "MM/dd HH:mm", { locale: zhCN });

  return (
    <div
      className={`group flex items-center gap-1 px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors ${
        active ? "bg-accent" : "hover:bg-accent/50"
      }`}
      onClick={onClick}
    >
      <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <div className="truncate text-xs">{note.title || "无标题笔记"}</div>
        <div className="text-[10px] text-muted-foreground">{timeStr}</div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="cursor-pointer">
          <div
            className="h-5 w-5 inline-flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 shrink-0 hover:bg-muted transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="h-3 w-3" />
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          {!showTrash && (
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onStar(); }}>
              <Star className={`h-3.5 w-3.5 mr-2 ${note.isStarred ? "text-amber-500 fill-current" : ""}`} />
              {note.isStarred ? "取消收藏" : "收藏"}
            </DropdownMenuItem>
          )}
          {!showTrash && (
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(); }}>
              <Copy className="h-3.5 w-3.5 mr-2" />
              复制
            </DropdownMenuItem>
          )}
          {showTrash ? (
            <>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRestore(); }}>
                恢复
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={(e) => { e.stopPropagation(); onPermanentDelete(); }}
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" />
                永久删除
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem
              className="text-destructive"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
            >
              <Trash2 className="h-3.5 w-3.5 mr-2" />
              删除
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
