import { NextRequest, NextResponse } from "next/server";
import { verifyToken, getUserByUsername, getUserById, verifyPassword, updatePassword } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const { currentPassword, newPassword } = await request.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "请填写所有密码字段" }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "新密码至少 6 个字符" }, { status: 400 });
    }

    const user = getUserById(payload.userId);
    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    const fullUser = getUserByUsername(user.username);
    if (!fullUser) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    const valid = await verifyPassword(currentPassword, fullUser.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "当前密码不正确" }, { status: 400 });
    }

    updatePassword(payload.userId, newPassword);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("PUT /api/auth/password error:", e);
    return NextResponse.json({ error: "密码修改失败" }, { status: 500 });
  }
}
