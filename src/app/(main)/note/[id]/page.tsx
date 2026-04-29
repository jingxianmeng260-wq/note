"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { NoteList } from "@/components/note-list";
import { TiptapEditor } from "@/components/tiptap-editor";
import { Input } from "@/components/ui/input";
import { Cloud, CloudOff, Loader2 } from "lucide-react";

type SaveState = "saved" | "saving" | "unsaved" | "error";

export default function NotePage() {
  const params = useParams();
  const noteId = params?.id as string;
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const contentRef = useRef(content);
  const titleRef = useRef(title);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mountedRef = useRef(true);

  // Keep refs in sync for beforeunload
  contentRef.current = content;
  titleRef.current = title;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // 保存前提醒
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (saveState === "unsaved") {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveState]);

  // 离开页面时强制保存
  useEffect(() => {
    return () => {
      if (contentRef.current && noteId) {
        navigator.sendBeacon(
          `/api/notes/${noteId}`,
          JSON.stringify({ content: contentRef.current, title: titleRef.current })
        );
      }
    };
  }, [noteId]);

  useEffect(() => {
    if (!noteId) return;
    async function load() {
      const res = await fetch(`/api/notes/${noteId}`);
      if (res.ok) {
        const note = await res.json();
        setContent(note.content || "");
        setTitle(note.title || "");
        setFolderId(note.folderId);
      }
      setLoading(false);
    }
    load();
  }, [noteId]);

  const save = useCallback(
    async (html: string, noteTitle?: string) => {
      setSaveState("saving");
      try {
        const res = await fetch(`/api/notes/${noteId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: html, title: noteTitle }),
        });
        if (mountedRef.current) {
          setSaveState(res.ok ? "saved" : "error");
        }
      } catch {
        if (mountedRef.current) setSaveState("error");
      }
    },
    [noteId]
  );

  const debouncedSave = useCallback(
    (html: string) => {
      setSaveState("unsaved");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => save(html), 1500);
    },
    [save]
  );

  function handleContentChange(html: string) {
    setContent(html);
    debouncedSave(html);
  }

  function handleTitleChange(newTitle: string) {
    setTitle(newTitle);
    setSaveState("unsaved");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => save(contentRef.current, newTitle), 800);
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-sm text-muted-foreground">加载中...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>
      <div className="w-72 max-w-xs shrink-0 border-r h-full">
        <NoteList folderId={folderId || undefined} activeNoteId={noteId} />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-8 pt-6 pb-2 border-b bg-background flex items-center gap-3">
          <Input
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="text-2xl font-bold border-none shadow-none px-0 h-auto focus-visible:ring-0 flex-1"
            placeholder="无标题笔记"
          />
          <div className="shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
            {saveState === "saving" && <><Loader2 className="h-3 w-3 animate-spin" />保存中</>}
            {saveState === "saved" && <><Cloud className="h-3 w-3" />已保存</>}
            {saveState === "unsaved" && <><CloudOff className="h-3 w-3" />未保存</>}
            {saveState === "error" && <span className="text-destructive">保存失败</span>}
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <TiptapEditor content={content} onChange={handleContentChange} noteId={noteId} />
        </div>
      </div>
    </div>
  );
}
