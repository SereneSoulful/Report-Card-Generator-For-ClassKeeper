"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FilePlus,
  History,
  Users,
  School,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "仪表盘",
    icon: LayoutDashboard,
  },
  {
    href: "/report/new",
    label: "新建报告",
    icon: FilePlus,
  },
  {
    href: "/classes",
    label: "班级管理",
    icon: School,
  },
  {
    href: "/history",
    label: "历史记录",
    icon: History,
  },
  {
    href: "/rosters",
    label: "预设名单",
    icon: Users,
  },
  {
    href: "/settings",
    label: "账号设置",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  function handleLogout() {
    logout();
    router.push("/");
  }

  const initials = (user?.display_name || "U").slice(0, 2).toUpperCase();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3 }}
      className="relative flex flex-col border-r bg-card h-screen"
    >
      <div className="flex h-14 items-center justify-between px-3 border-b">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              key="logo-full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <GraduationCap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-sm">成绩单</span>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return collapsed ? (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-center h-10 w-10 mx-auto rounded-lg transition-all duration-200",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
            </Link>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 h-10 rounded-lg text-sm font-medium transition-all duration-200",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {item.label}
              </motion.span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-2">
        {collapsed ? (
          <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 mx-auto rounded-lg"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 text-muted-foreground" />
              </Button>
        ) : (
          <div className="flex items-center gap-3 px-1">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.display_name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.school_name || "教师"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        )}
      </div>
      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.p
            key="credits"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 pb-3 text-center text-[10px] text-muted-foreground/40 leading-relaxed"
          >
            YCLuran 工作室 · Adver_Lina
            <br />
            感谢 Adver_Yaling 提供服务器
          </motion.p>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
