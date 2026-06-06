import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { createClass, getClassesByUser } from "@/lib/classes";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) return NextResponse.json({ error: "登录已过期" }, { status: 401 });

    const classes = getClassesByUser(payload.userId);
    return NextResponse.json({ classes });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "获取班级失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) return NextResponse.json({ error: "登录已过期" }, { status: 401 });

    const { name, grade, schoolType, students } = await request.json();
    if (!name || !grade || !schoolType || !students?.length) {
      return NextResponse.json({ error: "请填写所有必填信息" }, { status: 400 });
    }

    const cls = createClass({ userId: payload.userId, name, grade, schoolType, students });
    return NextResponse.json({ class: cls }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "创建班级失败" }, { status: 500 });
  }
}
