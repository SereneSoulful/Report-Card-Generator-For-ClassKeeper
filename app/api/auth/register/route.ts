import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserByUsername } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { username, displayName, password, schoolName } = await request.json();

    if (!username || !displayName || !password) {
      return NextResponse.json(
        { error: "用户名、显示名称和密码为必填项" },
        { status: 400 }
      );
    }

    if (username.length < 2 || username.length > 20) {
      return NextResponse.json(
        { error: "用户名长度应为 2-20 个字符" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "密码长度至少为 6 个字符" },
        { status: 400 }
      );
    }

    const existing = getUserByUsername(username);
    if (existing) {
      return NextResponse.json(
        { error: "该用户名已被注册" },
        { status: 409 }
      );
    }

    const user = createUser(username, displayName, password, schoolName);

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "注册失败，请稍后重试" },
      { status: 500 }
    );
  }
}
