"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { User, Lock, Loader2, Save } from "lucide-react";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { request } = useApi();

  const [displayName, setDisplayName] = useState(user?.display_name || "");
  const [schoolName, setSchoolName] = useState(user?.school_name || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveProfile() {
    setSavingProfile(true);
    const res = await request("/api/auth/me", {
      method: "PUT",
      body: JSON.stringify({ display_name: displayName, school_name: schoolName }),
    });
    if (res.ok) {
      toast.success("个人信息已更新");
    } else {
      toast.error(res.error || "更新失败");
    }
    setSavingProfile(false);
  }

  async function handleChangePassword() {
    if (!currentPassword || !newPassword) {
      toast.error("请填写所有密码字段");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("两次输入的新密码不一致");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("新密码至少 6 个字符");
      return;
    }
    setSavingPassword(true);
    const res = await request("/api/auth/password", {
      method: "PUT",
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });
    if (res.ok) {
      toast.success("密码已修改，请重新登录");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => logout(), 1500);
    } else {
      toast.error(res.error || "密码修改失败");
    }
    setSavingPassword(false);
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-2xl mx-auto space-y-6"
    >
      <motion.div variants={item}>
        <h1 className="text-2xl font-semibold">账号设置</h1>
        <p className="text-muted-foreground text-sm mt-1">
          管理你的个人信息和密码
        </p>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              个人信息
            </CardTitle>
            <CardDescription>修改显示名称和学校信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>显示名称</Label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>学校名称</Label>
              <Input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="选填"
              />
            </div>
            <div className="space-y-2">
              <Label>用户名</Label>
              <Input value={user?.username || ""} disabled className="opacity-60" />
              <p className="text-xs text-muted-foreground">用户名不可修改</p>
            </div>
            <Button
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="gap-2"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              保存修改
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              修改密码
            </CardTitle>
            <CardDescription>修改后将需要重新登录</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>当前密码</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>新密码</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少 6 个字符"
              />
            </div>
            <div className="space-y-2">
              <Label>确认新密码</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button
              onClick={handleChangePassword}
              disabled={savingPassword}
              variant="outline"
              className="gap-2"
            >
              {savingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              修改密码
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
