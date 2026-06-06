import * as XLSX from "xlsx";
import type { ReportStudent } from "@/types";
import { computeRankings, type RankingMode } from "./ranking";

const EXCEL_BORDER_STYLE = {
  top: { style: "thin", color: { rgb: "D1D5DB" } },
  bottom: { style: "thin", color: { rgb: "D1D5DB" } },
  left: { style: "thin", color: { rgb: "D1D5DB" } },
  right: { style: "thin", color: { rgb: "D1D5DB" } },
};

export function generateGradeExcel(
  students: ReportStudent[],
  subjects: string[],
  className: string,
  examName: string,
  rankingMode: RankingMode = "competition"
): Buffer {
  // Detect which ID columns to include
  const hasStudentId = students.some((s) => s.student_id?.trim());
  const hasName = students.some((s) => s.name?.trim());

  // Build headers dynamically
  const headers: string[] = [];
  if (hasStudentId) headers.push("学号");
  if (hasName) headers.push("姓名");
  headers.push(...subjects);
  headers.push("总分", "排名");

  // Calculate totals and rankings
  const totals = students.map((s) =>
    subjects.reduce((sum, subj) => sum + (s.scores[subj] || 0), 0)
  );
  const rankings = computeRankings(totals, rankingMode);

  const data: string[][] = [headers];

  for (let i = 0; i < students.length; i++) {
    const s = students[i];
    const row: string[] = [];
    if (hasStudentId) row.push(s.student_id);
    if (hasName) row.push(s.name);
    for (const subject of subjects) {
      row.push(String(s.scores[subject] ?? ""));
    }
    row.push(String(totals[i]));
    row.push(String(rankings[i]));
    data.push(row);
  }

  const ws = XLSX.utils.aoa_to_sheet(data);

  const colCount = headers.length;
  ws["!ref"] = `A1:${XLSX.utils.encode_col(colCount - 1)}${data.length}`;
  ws["!cols"] = headers.map((h, i) => {
    if (h === "学号" || h === "姓名") return { wch: 14 };
    if (h === "总分" || h === "排名") return { wch: 9 };
    return { wch: 10 };
  });

  for (let r = 0; r < data.length; r++) {
    for (let c = 0; c < colCount; c++) {
      const ref = XLSX.utils.encode_cell({ r, c });
      const cell = ws[ref] || { t: "s", v: data[r][c] || "" };
      ws[ref] = cell;
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "成绩单");
  const wbOut = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return Buffer.from(wbOut);
}

export function generateFileName(
  className: string,
  examName: string,
  date: string
): string {
  const safe = (s: string) => s.replace(/[\\/:*?"<>|]/g, "").trim();
  return `成绩单_${safe(className)}_${safe(examName)}_${date}.xlsx`;
}
