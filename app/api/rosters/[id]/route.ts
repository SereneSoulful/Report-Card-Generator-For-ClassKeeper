import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getRosterById, updateRoster, deleteRoster } from "@/lib/rosters";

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
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const { id } = await params;
    const roster = getRosterById(Number(id));
    if (!roster) {
      return NextResponse.json({ error: "名单不存在" }, { status: 404 });
    }
    if (roster.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    return NextResponse.json({ roster });
  } catch (e) {
    console.error("GET /api/rosters/[id] error:", e);
    return NextResponse.json({ error: "获取名单失败" }, { status: 500 });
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
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const { id } = await params;
    const existing = getRosterById(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "名单不存在" }, { status: 404 });
    }
    if (existing.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    const body = await request.json();
    const updated = updateRoster(Number(id), body);
    if (!updated) {
      return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }

    return NextResponse.json({ roster: updated });
  } catch (e) {
    console.error("PUT /api/rosters/[id] error:", e);
    return NextResponse.json({ error: "更新名单失败" }, { status: 500 });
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
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const { id } = await params;
    const existing = getRosterById(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "名单不存在" }, { status: 404 });
    }
    if (existing.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    deleteRoster(Number(id));
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE /api/rosters/[id] error:", e);
    return NextResponse.json({ error: "删除名单失败" }, { status: 500 });
  }
}
