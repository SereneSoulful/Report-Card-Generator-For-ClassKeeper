import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { createRoster, getRostersByUser } from "@/lib/rosters";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const rosters = getRostersByUser(payload.userId);
    return NextResponse.json({ rosters });
  } catch (e) {
    console.error("GET /api/rosters error:", e);
    return NextResponse.json({ error: "获取名单失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload) {
      return NextResponse.json({ error: "登录已过期" }, { status: 401 });
    }

    const { name, schoolType, students } = await request.json();
    if (!name || !schoolType || !students?.length) {
      return NextResponse.json({ error: "请填写所有必填信息" }, { status: 400 });
    }

    const roster = createRoster({
      userId: payload.userId,
      name,
      schoolType,
      students,
    });

    return NextResponse.json({ roster }, { status: 201 });
  } catch (e) {
    console.error("POST /api/rosters error:", e);
    return NextResponse.json({ error: "创建名单失败" }, { status: 500 });
  }
}
