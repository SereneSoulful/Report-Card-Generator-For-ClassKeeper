import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getClassById, updateClass, deleteClass, getClassStudentStats } from "@/lib/classes";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) return NextResponse.json({ error: "登录已过期" }, { status: 401 });

    const { id } = await params;
    const cls = getClassById(Number(id));
    if (!cls) return NextResponse.json({ error: "班级不存在" }, { status: 404 });
    if (cls.user_id !== payload.userId) return NextResponse.json({ error: "无权限" }, { status: 403 });

    const stats = getClassStudentStats(Number(id));
    return NextResponse.json({ class: cls, stats });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "获取班级失败" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) return NextResponse.json({ error: "登录已过期" }, { status: 401 });

    const { id } = await params;
    const existing = getClassById(Number(id));
    if (!existing) return NextResponse.json({ error: "班级不存在" }, { status: 404 });
    if (existing.user_id !== payload.userId) return NextResponse.json({ error: "无权限" }, { status: 403 });

    const body = await request.json();
    const updated = updateClass(Number(id), body);
    return NextResponse.json({ class: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "更新班级失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) return NextResponse.json({ error: "登录已过期" }, { status: 401 });

    const { id } = await params;
    const existing = getClassById(Number(id));
    if (!existing) return NextResponse.json({ error: "班级不存在" }, { status: 404 });
    if (existing.user_id !== payload.userId) return NextResponse.json({ error: "无权限" }, { status: 403 });

    deleteClass(Number(id));
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "删除班级失败" }, { status: 500 });
  }
}
