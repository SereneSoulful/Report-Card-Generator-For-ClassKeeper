"use client";

import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/20 p-4">
      <LoginForm />
      <p className="mt-8 text-center text-xs text-muted-foreground/60">
        本软件来自 <span className="font-medium text-muted-foreground/80">YCLuran 工作室</span> 的 Adver_Lina
        <span className="mx-2 text-muted-foreground/30">|</span>
        感谢 <span className="font-medium text-muted-foreground/80">Adver_Yaling</span> 提供服务器
      </p>
    </div>
  );
}
