/**
 * MySQL-backed user store.
 */

import bcrypt from "bcryptjs";
import { type RowDataPacket } from "mysql2";
import { execute, queryRows } from "@/lib/db";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

const SALT_ROUNDS = 12;

interface UserRow extends RowDataPacket {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface UserIdRow extends RowDataPacket {
  id: string;
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    passwordHash: row.passwordHash,
    createdAt: row.createdAt,
  };
}

/** Find a user by username (case-insensitive). */
export async function findByUsername(username: string): Promise<User | null> {
  const rows = await queryRows<UserRow>(
    `
      SELECT
        id,
        username,
        password_hash AS passwordHash,
        created_at AS createdAt
      FROM users
      WHERE LOWER(username) = LOWER(?)
      LIMIT 1
    `,
    [username]
  );

  return rows[0] ? toUser(rows[0]) : null;
}

/** Get the user ID for a username. */
export async function getUserIdByUsername(username: string): Promise<string | null> {
  const rows = await queryRows<UserIdRow>(
    `
      SELECT id
      FROM users
      WHERE LOWER(username) = LOWER(?)
      LIMIT 1
    `,
    [username]
  );

  return rows[0]?.id ?? null;
}

/** Create a new user. Returns null if the username is already taken. */
export async function createUser(username: string, plainPassword: string): Promise<User | null> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);

  try {
    await execute(
      `
        INSERT INTO users (id, username, password_hash, created_at)
        VALUES (?, ?, ?, ?)
      `,
      [id, username, passwordHash, createdAt]
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error) {
      const maybeCode = (error as { code?: string }).code;
      if (maybeCode === "ER_DUP_ENTRY") {
        return null;
      }
    }
    throw error;
  }

  return { id, username, passwordHash, createdAt };
}

/** Verify a plain password against a stored hash. */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

