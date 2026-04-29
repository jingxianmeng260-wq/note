"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/theme-provider";
import { toast } from "sonner";
import { Sun, Moon, Save, User } from "lucide-react";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const { theme, toggle } = useTheme();
  const [name, setName] = useState(session?.user?.name || "");
  const [saving, setSaving] = useState(false);

  async function handleSaveName() {
    if (!name.trim()) {
      toast.error("名称不能为空");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "保存失败");
        return;
      }
      await update();
      toast.success("昵称已更新");
    } catch {
      toast.error("保存失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>未登录，正在跳转...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-8 space-y-8">
          <div>
            <h1 className="text-2xl font-bold">设置</h1>
            <p className="text-sm text-muted-foreground mt-1">管理你的账户和应用偏好</p>
          </div>

          {/* 个人信息 */}
          <div className="p-6 space-y-4 border rounded-lg">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <h2 className="text-lg font-semibold">个人信息</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">邮箱</label>
                <Input value={session.user.email || ""} disabled className="bg-muted" />
                <p className="text-xs text-muted-foreground">邮箱暂不支持修改</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">昵称</label>
                <div className="flex gap-2">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="输入你的昵称"
                    maxLength={50}
                  />
                  <Button onClick={handleSaveName} disabled={saving}>
                    <Save className="h-4 w-4 mr-1" />
                    {saving ? "保存中..." : "保存"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* 外观 */}
          <div className="p-6 space-y-4 border rounded-lg">
            <div className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <h2 className="text-lg font-semibold">外观</h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">主题模式</p>
                <p className="text-xs text-muted-foreground">
                  当前：{theme === "dark" ? "深色模式" : "浅色模式"}
                </p>
              </div>
              <Button variant="outline" onClick={toggle}>
                {theme === "dark" ? (
                  <><Sun className="h-4 w-4 mr-2" />切换浅色</>
                ) : (
                  <><Moon className="h-4 w-4 mr-2" />切换深色</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
