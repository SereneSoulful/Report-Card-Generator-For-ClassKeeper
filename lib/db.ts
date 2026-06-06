import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "grade-report.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initTables(db);
  }
  return db;
}

function initTables(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      school_name TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      class_name TEXT NOT NULL,
      grade TEXT NOT NULL,
      school_type TEXT NOT NULL CHECK(school_type IN ('primary', 'middle')),
      exam_name TEXT NOT NULL,
      exam_date TEXT NOT NULL,
      subjects TEXT NOT NULL DEFAULT '[]',
      student_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      student_id TEXT NOT NULL DEFAULT '',
      scores TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS rosters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      school_type TEXT NOT NULL CHECK(school_type IN ('primary', 'middle')),
      students TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      grade TEXT NOT NULL DEFAULT '',
      school_type TEXT NOT NULL CHECK(school_type IN ('primary', 'middle')),
      students TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
    CREATE INDEX IF NOT EXISTS idx_students_report_id ON students(report_id);
    CREATE INDEX IF NOT EXISTS idx_rosters_user_id ON rosters(user_id);
    CREATE INDEX IF NOT EXISTS idx_classes_user_id ON classes(user_id);
  `);

  // Migration: add class_id column to reports if it doesn't exist
  const cols = db.pragma("table_info(reports)") as { name: string }[];
  if (!cols.some((c) => c.name === "class_id")) {
    db.exec("ALTER TABLE reports ADD COLUMN class_id INTEGER REFERENCES classes(id)");
  }
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
