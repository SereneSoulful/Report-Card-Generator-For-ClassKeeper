import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { getDb } from "./db";
import type { User } from "@/types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "grade-report-jwt-secret-key-2024"
);

const EXPIRATION_7D = "7d";
const EXPIRATION_1D = "24h";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(
  userId: number,
  rememberMe: boolean
): Promise<string> {
  return new SignJWT({ sub: String(userId) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? EXPIRATION_7D : EXPIRATION_1D)
    .sign(JWT_SECRET);
}

export async function verifyToken(
  token: string
): Promise<{ userId: number } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const sub = payload.sub;
    if (!sub) return null;
    return { userId: Number(sub) };
  } catch {
    return null;
  }
}

export function createUser(
  username: string,
  displayName: string,
  password: string,
  schoolName?: string
): User {
  const db = getDb();
  const hash = bcrypt.hashSync(password, 12);
  const stmt = db.prepare(
    "INSERT INTO users (username, display_name, password_hash, school_name) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(username, displayName, hash, schoolName || null);
  return getUserById(Number(result.lastInsertRowid))!;
}

export function getUserByUsername(username: string): (User & { password_hash: string }) | null {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, username, display_name, password_hash, school_name, created_at FROM users WHERE username = ?"
    )
    .get(username) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: row.id as number,
    username: row.username as string,
    display_name: row.display_name as string,
    password_hash: row.password_hash as string,
    school_name: row.school_name as string | null,
    created_at: row.created_at as string,
  };
}

export function getUserById(id: number): User | null {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, username, display_name, school_name, created_at FROM users WHERE id = ?"
    )
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: row.id as number,
    username: row.username as string,
    display_name: row.display_name as string,
    school_name: row.school_name as string | null,
    created_at: row.created_at as string,
  };
}

export function updateUser(
  id: number,
  data: { display_name?: string; school_name?: string }
): User | null {
  const db = getDb();
  const sets: string[] = [];
  const params: (string | number)[] = [];
  if (data.display_name !== undefined) {
    sets.push("display_name = ?");
    params.push(data.display_name);
  }
  if (data.school_name !== undefined) {
    sets.push("school_name = ?");
    params.push(data.school_name);
  }
  if (sets.length === 0) return getUserById(id);
  params.push(id);
  db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  return getUserById(id);
}

export function updatePassword(
  id: number,
  newPassword: string
): boolean {
  const db = getDb();
  const hash = bcrypt.hashSync(newPassword, 12);
  const result = db
    .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
    .run(hash, id);
  return result.changes > 0;
}
