"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { NoteList } from "@/components/note-list";
import { Input } from "@/components/ui/input";
import { Search, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    }
  }

  return (
    <div className="flex h-screen">
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>
      <div className="w-96 max-w-xs shrink-0 border-r h-full flex flex-col">
        <div className="p-3 border-b space-y-3">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h2 className="text-sm font-semibold">搜索笔记</h2>
          </div>
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="输入关键词搜索..."
              className="pl-8 h-9"
              autoFocus
            />
          </form>
        </div>
        <div className="flex-1 overflow-hidden">
          {query ? (
            <NoteList searchQuery={query} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-muted-foreground">输入关键词开始搜索</p>
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-muted/20">
        <div className="text-center space-y-2">
          <Search className="h-8 w-8 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground text-sm">
            {query ? `搜索"${query}"的结果，点击左侧笔记查看` : "在上方输入关键词搜索笔记"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">
        <div className="text-sm text-muted-foreground">加载中...</div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
