import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getReportById } from "@/lib/reports";
import { generateGradeExcel, generateFileName } from "@/lib/excel";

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

    const buffer = generateGradeExcel(
      report.students,
      report.subjects,
      report.class_name,
      report.exam_name,
      (request.nextUrl.searchParams.get("mode") as "dense" | "competition") || "competition"
    );

    const fileName = generateFileName(
      report.class_name,
      report.exam_name,
      report.exam_date
    );

    return new Response(buffer as BodyInit, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      },
    });
  } catch (e) {
    console.error("GET /api/reports/[id]/export error:", e);
    return NextResponse.json({ error: "导出失败" }, { status: 500 });
  }
}
