import { getDb } from "./db";
import type {
  Report,
  ReportStudent,
  ReportListItem,
  ReportWithStudents,
  SchoolType,
} from "@/types";

export function createReport(data: {
  userId: number;
  title: string;
  className: string;
  grade: string;
  schoolType: SchoolType;
  examName: string;
  examDate: string;
  subjects: string[];
  students: { name: string; student_id: string; scores: Record<string, number> }[];
}): ReportWithStudents {
  const db = getDb();

  const reportStmt = db.prepare(
    `INSERT INTO reports (user_id, title, class_name, grade, school_type, exam_name, exam_date, subjects, student_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const result = reportStmt.run(
    data.userId,
    data.title,
    data.className,
    data.grade,
    data.schoolType,
    data.examName,
    data.examDate,
    JSON.stringify(data.subjects),
    data.students.length
  );
  const reportId = Number(result.lastInsertRowid);

  const studentStmt = db.prepare(
    `INSERT INTO students (report_id, name, student_id, scores) VALUES (?, ?, ?, ?)`
  );
  const insertStudents = db.transaction(
    (
      students: typeof data.students
    ) => {
      for (const s of students) {
        studentStmt.run(reportId, s.name, s.student_id, JSON.stringify(s.scores));
      }
    }
  );
  insertStudents(data.students);

  return getReportById(reportId)!;
}

export function getReportById(id: number): ReportWithStudents | null {
  const db = getDb();
  const report = db
    .prepare(
      `SELECT id, user_id, title, class_name, grade, school_type, exam_name, exam_date,
              subjects, student_count, created_at, updated_at
       FROM reports WHERE id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;

  if (!report) return null;

  const students = db
    .prepare("SELECT id, report_id, name, student_id, scores FROM students WHERE report_id = ?")
    .all(id) as Record<string, unknown>[];

  return {
    id: report.id as number,
    user_id: report.user_id as number,
    title: report.title as string,
    class_name: report.class_name as string,
    grade: report.grade as string,
    school_type: report.school_type as SchoolType,
    exam_name: report.exam_name as string,
    exam_date: report.exam_date as string,
    subjects: JSON.parse(report.subjects as string),
    student_count: report.student_count as number,
    created_at: report.created_at as string,
    updated_at: report.updated_at as string,
    students: students.map((s) => ({
      id: s.id as number,
      report_id: s.report_id as number,
      name: s.name as string,
      student_id: s.student_id as string,
      scores: JSON.parse(s.scores as string) as Record<string, number>,
    })),
  };
}

export function getReportsByUser(
  userId: number,
  options?: { search?: string; schoolType?: SchoolType; limit?: number; offset?: number }
): { reports: ReportListItem[]; total: number } {
  const db = getDb();
  const conditions: string[] = ["user_id = ?"];
  const params: (string | number)[] = [userId];

  if (options?.search) {
    conditions.push("(title LIKE ? OR class_name LIKE ? OR exam_name LIKE ?)");
    const q = `%${options.search}%`;
    params.push(q, q, q);
  }
  if (options?.schoolType) {
    conditions.push("school_type = ?");
    params.push(options.schoolType);
  }

  const where = conditions.join(" AND ");
  const limit = options?.limit ?? 20;
  const offset = options?.offset ?? 0;

  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM reports WHERE ${where}`)
    .get(...params) as { count: number };

  const reports = db
    .prepare(
      `SELECT id, user_id, title, class_name, grade, school_type, exam_name, exam_date,
              subjects, student_count, created_at, updated_at
       FROM reports WHERE ${where}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Record<string, unknown>[];

  return {
    reports: reports.map((r) => ({
      id: r.id as number,
      user_id: r.user_id as number,
      title: r.title as string,
      class_name: r.class_name as string,
      grade: r.grade as string,
      school_type: r.school_type as SchoolType,
      exam_name: r.exam_name as string,
      exam_date: r.exam_date as string,
      subjects: JSON.parse(r.subjects as string),
      student_count: r.student_count as number,
      created_at: r.created_at as string,
      updated_at: r.updated_at as string,
    })),
    total: countRow.count,
  };
}

export function updateReport(
  id: number,
  data: {
    title?: string;
    className?: string;
    grade?: string;
    schoolType?: SchoolType;
    examName?: string;
    examDate?: string;
    subjects?: string[];
    students?: { name: string; student_id: string; scores: Record<string, number> }[];
  }
): ReportWithStudents | null {
  const db = getDb();
  const sets: string[] = [];
  const params: (string | number)[] = [];

  if (data.title !== undefined) {
    sets.push("title = ?");
    params.push(data.title);
  }
  if (data.className !== undefined) {
    sets.push("class_name = ?");
    params.push(data.className);
  }
  if (data.grade !== undefined) {
    sets.push("grade = ?");
    params.push(data.grade);
  }
  if (data.schoolType !== undefined) {
    sets.push("school_type = ?");
    params.push(data.schoolType);
  }
  if (data.examName !== undefined) {
    sets.push("exam_name = ?");
    params.push(data.examName);
  }
  if (data.examDate !== undefined) {
    sets.push("exam_date = ?");
    params.push(data.examDate);
  }
  if (data.subjects !== undefined) {
    sets.push("subjects = ?");
    params.push(JSON.stringify(data.subjects));
  }
  if (data.students !== undefined) {
    sets.push("student_count = ?");
    params.push(data.students.length);
  }

  if (sets.length > 0) {
    sets.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE reports SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  }

  if (data.students !== undefined) {
    const updateStudents = db.transaction(() => {
      db.prepare("DELETE FROM students WHERE report_id = ?").run(id);
      const stmt = db.prepare(
        "INSERT INTO students (report_id, name, student_id, scores) VALUES (?, ?, ?, ?)"
      );
      for (const s of data.students!) {
        stmt.run(id, s.name, s.student_id, JSON.stringify(s.scores));
      }
    });
    updateStudents();
  }

  return getReportById(id);
}

export function deleteReport(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM reports WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getDashboardStats(userId: number): {
  totalReports: number;
  totalStudents: number;
  thisMonthReports: number;
  latestReport: ReportListItem | null;
} {
  const db = getDb();

  const totalReports = (
    db.prepare("SELECT COUNT(*) as count FROM reports WHERE user_id = ?").get(userId) as { count: number }
  ).count;

  const totalStudents = (
    db
      .prepare(
        `SELECT COALESCE(SUM(student_count), 0) as count FROM reports WHERE user_id = ?`
      )
      .get(userId) as { count: number }
  ).count;

  const thisMonthReports = (
    db
      .prepare(
        `SELECT COUNT(*) as count FROM reports
         WHERE user_id = ? AND created_at >= datetime('now', 'start of month')`
      )
      .get(userId) as { count: number }
  ).count;

  const latestReport = db
    .prepare(
      `SELECT id, user_id, title, class_name, grade, school_type, exam_name, exam_date,
              subjects, student_count, created_at, updated_at
       FROM reports WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(userId) as Record<string, unknown> | undefined;

  return {
    totalReports,
    totalStudents,
    thisMonthReports,
    latestReport: latestReport
      ? {
          id: latestReport.id as number,
          user_id: latestReport.user_id as number,
          title: latestReport.title as string,
          class_name: latestReport.class_name as string,
          grade: latestReport.grade as string,
          school_type: latestReport.school_type as SchoolType,
          exam_name: latestReport.exam_name as string,
          exam_date: latestReport.exam_date as string,
          subjects: JSON.parse(latestReport.subjects as string),
          student_count: latestReport.student_count as number,
          created_at: latestReport.created_at as string,
          updated_at: latestReport.updated_at as string,
        }
      : null,
  };
}

export function isExamNameTaken(
  userId: number,
  examName: string,
  className: string,
  excludeId?: number
): boolean {
  const db = getDb();
  let query = `SELECT COUNT(*) as count FROM reports WHERE user_id = ? AND exam_name = ? AND class_name = ?`;
  const params: (string | number)[] = [userId, examName, className];
  if (excludeId !== undefined) {
    query += ` AND id != ?`;
    params.push(excludeId);
  }
  const row = db.prepare(query).get(...params) as { count: number };
  return row.count > 0;
}
