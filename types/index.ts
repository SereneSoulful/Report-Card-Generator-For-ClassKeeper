export interface User {
  id: number;
  username: string;
  display_name: string;
  school_name: string | null;
  created_at: string;
}

export interface Report {
  id: number;
  user_id: number;
  title: string;
  class_name: string;
  grade: string;
  school_type: "primary" | "middle";
  exam_name: string;
  exam_date: string;
  subjects: string[];
  student_count: number;
  created_at: string;
  updated_at: string;
}

export interface ReportStudent {
  id: number;
  report_id: number;
  name: string;
  student_id: string;
  scores: Record<string, number>;
}

export interface StudentEntry {
  name: string;
  student_id: string;
}

export interface Roster {
  id: number;
  user_id: number;
  name: string;
  school_type: "primary" | "middle";
  students: StudentEntry[];
  created_at: string;
}

export interface ReportWithStudents extends Report {
  students: ReportStudent[];
}

export interface ReportListItem extends Report {
  students?: ReportStudent[];
}

export type SchoolType = "primary" | "middle";

export interface SubjectConfig {
  value: string;
  label: string;
  category: "main" | "science" | "humanities" | "arts" | "other";
}
