import { getDb } from "./db";
import type { Roster, StudentEntry, SchoolType } from "@/types";

export function createRoster(data: {
  userId: number;
  name: string;
  schoolType: SchoolType;
  students: StudentEntry[];
}): Roster {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO rosters (user_id, name, school_type, students) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(
    data.userId,
    data.name,
    data.schoolType,
    JSON.stringify(data.students)
  );
  return getRosterById(Number(result.lastInsertRowid))!;
}

export function getRosterById(id: number): Roster | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, user_id, name, school_type, students, created_at FROM rosters WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: row.id as number,
    user_id: row.user_id as number,
    name: row.name as string,
    school_type: row.school_type as SchoolType,
    students: JSON.parse(row.students as string) as StudentEntry[],
    created_at: row.created_at as string,
  };
}

export function getRostersByUser(userId: number): Roster[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, user_id, name, school_type, students, created_at FROM rosters WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: row.id as number,
    user_id: row.user_id as number,
    name: row.name as string,
    school_type: row.school_type as SchoolType,
    students: JSON.parse(row.students as string) as StudentEntry[],
    created_at: row.created_at as string,
  }));
}

export function updateRoster(
  id: number,
  data: { name?: string; schoolType?: SchoolType; students?: StudentEntry[] }
): Roster | null {
  const db = getDb();
  const sets: string[] = [];
  const params: (string | number)[] = [];

  if (data.name !== undefined) {
    sets.push("name = ?");
    params.push(data.name);
  }
  if (data.schoolType !== undefined) {
    sets.push("school_type = ?");
    params.push(data.schoolType);
  }
  if (data.students !== undefined) {
    sets.push("students = ?");
    params.push(JSON.stringify(data.students));
  }

  if (sets.length === 0) return getRosterById(id);

  params.push(id);
  db.prepare(`UPDATE rosters SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  return getRosterById(id);
}

export function deleteRoster(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM rosters WHERE id = ?").run(id);
  return result.changes > 0;
}
