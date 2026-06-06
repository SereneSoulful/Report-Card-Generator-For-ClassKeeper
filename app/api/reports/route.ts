import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { createReport, getReportsByUser, getDashboardStats, isExamNameTaken } from "@/lib/reports";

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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const schoolType = searchParams.get("schoolType") as "primary" | "middle" | undefined;
    const limit = Number(searchParams.get("limit")) || 20;
    const offset = Number(searchParams.get("offset")) || 0;

    const { reports, total } = getReportsByUser(payload.userId, {
      search,
      schoolType,
      limit,
      offset,
    });
    const stats = getDashboardStats(payload.userId);

    return NextResponse.json({ reports, total, stats });
  } catch (e) {
    console.error("GET /api/reports error:", e);
    return NextResponse.json({ error: "获取报告列表失败" }, { status: 500 });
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

    const body = await request.json();
    const { title, className, grade, schoolType, examName, examDate, subjects, students } = body;

    if (!title || !className || !grade || !schoolType || !examName || !examDate || !subjects?.length || !students?.length) {
      return NextResponse.json({ error: "请填写所有必填信息" }, { status: 400 });
    }

    // 检查考试名称+班级是否重复
    if (isExamNameTaken(payload.userId, examName, className)) {
      return NextResponse.json(
        { error: `「${examName}」在「${className}」中已存在，请更换考试名称或班级` },
        { status: 409 }
      );
    }

    // 检查学号和姓名是否重复
    const studentIds = students.map((s: { student_id: string }) => s.student_id).filter(Boolean);
    const studentNames = students.map((s: { name: string }) => s.name.trim()).filter(Boolean);
    if (new Set(studentIds).size !== studentIds.length) {
      return NextResponse.json({ error: "学号不能重复，请检查" }, { status: 400 });
    }
    if (new Set(studentNames).size !== studentNames.length) {
      return NextResponse.json({ error: "学生姓名不能重复，请检查" }, { status: 400 });
    }

    const report = createReport({
      userId: payload.userId,
      title,
      className,
      grade,
      schoolType,
      examName,
      examDate,
      subjects,
      students,
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (e) {
    console.error("POST /api/reports error:", e);
    return NextResponse.json({ error: "创建报告失败" }, { status: 500 });
  }
}
