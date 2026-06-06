import { getDb } from "./db";
import type { SchoolType, ReportListItem, ReportWithStudents } from "@/types";

export interface ClassRecord {
  id: number;
  user_id: number;
  name: string;
  grade: string;
  school_type: SchoolType;
  students: { name: string; student_id: string }[];
  created_at: string;
}

export interface StudentStats {
  name: string;
  student_id: string;
  totalExams: number;
  avgTotal: number;
  bestRank: number;
  latestTotal: number;
  reportSummaries: {
    reportId: number;
    examName: string;
    examDate: string;
    total: number;
    rank: number;
  }[];
}

export function createClass(data: {
  userId: number;
  name: string;
  grade: string;
  schoolType: SchoolType;
  students: { name: string; student_id: string }[];
}): ClassRecord {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO classes (user_id, name, grade, school_type, students) VALUES (?, ?, ?, ?, ?)"
  );
  const result = stmt.run(
    data.userId,
    data.name,
    data.grade,
    data.schoolType,
    JSON.stringify(data.students)
  );
  return getClassById(Number(result.lastInsertRowid))!;
}

export function getClassById(id: number): ClassRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM classes WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return rowToClass(row);
}

export function getClassesByUser(userId: number): ClassRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM classes WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Record<string, unknown>[];
  return rows.map(rowToClass);
}

export function updateClass(
  id: number,
  data: { name?: string; grade?: string; schoolType?: SchoolType; students?: { name: string; student_id: string }[] }
): ClassRecord | null {
  const db = getDb();
  const sets: string[] = [];
  const params: (string | number)[] = [];

  if (data.name !== undefined) { sets.push("name = ?"); params.push(data.name); }
  if (data.grade !== undefined) { sets.push("grade = ?"); params.push(data.grade); }
  if (data.schoolType !== undefined) { sets.push("school_type = ?"); params.push(data.schoolType); }
  if (data.students !== undefined) { sets.push("students = ?"); params.push(JSON.stringify(data.students)); }

  if (sets.length === 0) return getClassById(id);
  params.push(id);
  db.prepare(`UPDATE classes SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  return getClassById(id);
}

export function deleteClass(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM classes WHERE id = ?").run(id);
  return result.changes > 0;
}

/**
 * 获取班级内所有学生，在所有关联报告中的成绩统计
 */
export function getClassStudentStats(classId: number): StudentStats[] {
  const db = getDb();
  const cls = getClassById(classId);
  if (!cls) return [];

  // Get all reports linked to this class
  const reports = db
    .prepare(
      `SELECT id, exam_name, exam_date, subjects FROM reports
       WHERE class_id = ? ORDER BY exam_date DESC`
    )
    .all(classId) as { id: number; exam_name: string; exam_date: string; subjects: string }[];

  const statsMap = new Map<string, StudentStats>();

  for (const report of reports) {
    const students = db
      .prepare("SELECT name, student_id, scores FROM students WHERE report_id = ?")
      .all(report.id) as { name: string; student_id: string; scores: string }[];

    const subjects = JSON.parse(report.subjects) as string[];

    // Calculate rankings for this report
    const totals = students.map((s) => {
      const scores: Record<string, number> = JSON.parse(s.scores);
      return subjects.reduce((sum, subj) => sum + (scores[subj] || 0), 0);
    });

    // Competition ranking
    const sorted = totals.map((t, i) => ({ total: t, index: i })).sort((a, b) => b.total - a.total);
    const ranks: number[] = new Array(students.length);
    let cr = 1;
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i].total < sorted[i - 1].total) cr = i + 1;
      ranks[sorted[i].index] = cr;
    }

    for (let i = 0; i < students.length; i++) {
      const s = students[i];
      const key = `${s.name}||${s.student_id}`;
      if (!statsMap.has(key)) {
        statsMap.set(key, {
          name: s.name,
          student_id: s.student_id,
          totalExams: 0,
          avgTotal: 0,
          bestRank: Infinity,
          latestTotal: 0,
          reportSummaries: [],
        });
      }
      const stats = statsMap.get(key)!;
      stats.totalExams++;
      stats.avgTotal =
        (stats.avgTotal * (stats.totalExams - 1) + totals[i]) / stats.totalExams;
      if (ranks[i] < stats.bestRank) stats.bestRank = ranks[i];
      stats.latestTotal = totals[i];
      stats.reportSummaries.push({
        reportId: report.id,
        examName: report.exam_name,
        examDate: report.exam_date,
        total: totals[i],
        rank: ranks[i],
      });
    }
  }

  return Array.from(statsMap.values()).sort(
    (a, b) => b.avgTotal - a.avgTotal
  );
}

function rowToClass(row: Record<string, unknown>): ClassRecord {
  return {
    id: row.id as number,
    user_id: row.user_id as number,
    name: row.name as string,
    grade: row.grade as string,
    school_type: row.school_type as SchoolType,
    students: JSON.parse(row.students as string),
    created_at: row.created_at as string,
  };
}
