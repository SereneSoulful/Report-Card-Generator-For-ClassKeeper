import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getReportById, updateReport, deleteReport, isExamNameTaken } from "@/lib/reports";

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
    const report = getReportById(Number(id));
    if (!report) {
      return NextResponse.json({ error: "报告不存在" }, { status: 404 });
    }
    if (report.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    return NextResponse.json({ report });
  } catch (e) {
    console.error("GET /api/reports/[id] error:", e);
    return NextResponse.json({ error: "获取报告失败" }, { status: 500 });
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
    const existing = getReportById(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "报告不存在" }, { status: 404 });
    }
    if (existing.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    const body = await request.json();

    // 检查考试名称+班级是否重复
    const newExamName = body.examName || existing.exam_name;
    const newClassName = body.className || existing.class_name;
    if (
      (body.examName && body.examName !== existing.exam_name) ||
      (body.className && body.className !== existing.class_name)
    ) {
      if (isExamNameTaken(payload.userId, newExamName, newClassName, Number(id))) {
        return NextResponse.json(
          { error: `「${newExamName}」在「${newClassName}」中已存在` },
          { status: 409 }
        );
      }
    }

    // 检查学号和姓名是否重复
    if (body.students) {
      const studentIds = body.students.map((s: { student_id: string }) => s.student_id).filter(Boolean);
      const studentNames = body.students.map((s: { name: string }) => s.name.trim()).filter(Boolean);
      if (new Set(studentIds).size !== studentIds.length) {
        return NextResponse.json({ error: "学号不能重复，请检查" }, { status: 400 });
      }
      if (new Set(studentNames).size !== studentNames.length) {
        return NextResponse.json({ error: "学生姓名不能重复，请检查" }, { status: 400 });
      }
    }

    const updated = updateReport(Number(id), body);
    if (!updated) {
      return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }

    return NextResponse.json({ report: updated });
  } catch (e) {
    console.error("PUT /api/reports/[id] error:", e);
    return NextResponse.json({ error: "更新报告失败" }, { status: 500 });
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
    const existing = getReportById(Number(id));
    if (!existing) {
      return NextResponse.json({ error: "报告不存在" }, { status: 404 });
    }
    if (existing.user_id !== payload.userId) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    deleteReport(Number(id));
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE /api/reports/[id] error:", e);
    return NextResponse.json({ error: "删除报告失败" }, { status: 500 });
  }
}
