"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Trash2,
  NotebookPen,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  children?: FolderItem[];
}

export function FolderTree() {
  const router = useRouter();
  const params = useParams();
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [creating, setCreating] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  const fetchFolders = useCallback(async () => {
    const res = await fetch("/api/folders");
    const data = await res.json();
    setFolders(data);
  }, []);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  async function createFolder(parentId: string | null) {
    const name = newName.trim() || "新建文件夹";
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, parentId }),
    });
    if (res.ok) {
      await fetchFolders();
      setCreating(null);
      setNewName("");
      if (parentId) setExpanded((prev) => new Set(prev).add(parentId));
    }
  }

  async function renameFolder(id: string) {
    if (!editing) return;
    const res = await fetch(`/api/folders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editing.name }),
    });
    if (res.ok) {
      await fetchFolders();
      setEditing(null);
    }
  }

  async function deleteFolder(id: string) {
    const res = await fetch(`/api/folders/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchFolders();
      toast.success("文件夹已删除");
    }
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function renderTree(items: FolderItem[], depth: number) {
    return items.map((folder) => (
      <div key={folder.id}>
        <div
          className={`group flex items-center gap-0.5 py-0.5 pr-1 rounded-md hover:bg-accent cursor-pointer text-sm ${
            params?.folderId === folder.id ? "bg-accent" : ""
          }`}
          style={{ paddingLeft: `${depth * 16 + 4}px` }}
          onClick={() => router.push(`/folder/${folder.id}`)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(folder.id);
            }}
          >
            {expanded.has(folder.id) ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </Button>

          {expanded.has(folder.id) ? (
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          ) : (
            <Folder className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          )}

          {editing?.id === folder.id ? (
            <Input
              className="h-6 text-xs flex-1"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              onBlur={() => renameFolder(folder.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") renameFolder(folder.id);
                if (e.key === "Escape") setEditing(null);
              }}
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="flex-1 truncate text-xs">{folder.name}</span>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer">
              <div
                className="h-5 w-5 inline-flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 shrink-0 hover:bg-muted transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3 w-3" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-32">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setCreating(folder.id);
                  setNewName("");
                }}
              >
                <FolderPlus className="h-3.5 w-3.5 mr-2" />
                新建子文件夹
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/?new=true&folderId=${folder.id}`);
                }}
              >
                <NotebookPen className="h-3.5 w-3.5 mr-2" />
                新建笔记
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setEditing({ id: folder.id, name: folder.name });
                }}
              >
                <Pencil className="h-3.5 w-3.5 mr-2" />
                重命名
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFolder(folder.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" />
                删除
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {expanded.has(folder.id) && folder.children && (
          <div>{renderTree(folder.children, depth + 1)}</div>
        )}
        {creating === folder.id && (
          <div className="flex items-center gap-1 py-0.5" style={{ paddingLeft: `${(depth + 1) * 16 + 4}px` }}>
            <Input
              className="h-6 text-xs flex-1"
              placeholder="文件夹名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") createFolder(folder.id);
                if (e.key === "Escape") setCreating(null);
              }}
              autoFocus
            />
          </div>
        )}
      </div>
    ));
  }

  return (
    <div className="space-y-0.5 py-1">
      <div className="flex items-center justify-between px-1 mb-1">
        <span className="text-xs font-medium text-muted-foreground">文件夹</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          onClick={() => {
            setCreating("root");
            setNewName("");
          }}
        >
          <FolderPlus className="h-3 w-3" />
        </Button>
      </div>
      {creating === "root" && (
        <div className="flex items-center gap-1 py-0.5 px-1">
          <Input
            className="h-6 text-xs flex-1"
            placeholder="文件夹名"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") createFolder(null);
              if (e.key === "Escape") setCreating(null);
            }}
            autoFocus
          />
        </div>
      )}
      {renderTree(folders, 0)}
    </div>
  );
}
