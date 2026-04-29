"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { FolderTree } from "@/components/folder-tree";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "@/components/theme-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Trash2,
  Sun,
  Moon,
  LogOut,
  User,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import Link from "next/link";

interface SidebarProps {
  onCollapse?: (collapsed: boolean) => void;
}

export function Sidebar({ onCollapse }: SidebarProps) {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  function handleCollapse() {
    const next = !collapsed;
    setCollapsed(next);
    onCollapse?.(next);
  }

  if (collapsed) {
    return (
      <aside className="w-12 border-r bg-sidebar flex flex-col items-center py-3 gap-3">
        <Button variant="ghost" size="icon" onClick={handleCollapse}>
          <PanelLeft className="h-4 w-4" />
        </Button>
      </aside>
    );
  }

  return (
    <aside className="w-60 border-r bg-sidebar flex flex-col h-full">
      <div className="p-3 flex items-center justify-between border-b">
        <Link href="/" className="font-semibold text-sm truncate">
          AI Notes
        </Link>
        <Button variant="ghost" size="icon" onClick={handleCollapse}>
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="p-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="搜索笔记..."
              className="pl-7 h-8 text-xs"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  router.push(`/search?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                }
              }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          <FolderTree />
        </div>

        <div className="p-2 border-t space-y-1">
          <Link href="/trash">
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs">
              <Trash2 className="h-3.5 w-3.5 mr-2" />
              回收站
            </Button>
          </Link>
        </div>
      </div>

      <div className="p-3 border-t flex items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger className="cursor-pointer">
            <div className="inline-flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-sm hover:bg-muted transition-colors">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs truncate max-w-[100px]">{session?.user?.name}</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <User className="h-4 w-4 mr-2" />
              设置
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              退出登录
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon" onClick={toggle} className="h-7 w-7">
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </Button>
      </div>
    </aside>
  );
}
