/**
 * MySQL-backed task store for the Tactics Board.
 */

import { type RowDataPacket } from "mysql2";
import { execute, queryRows } from "@/lib/db";
import { getUserIdByUsername } from "@/lib/users-store";

export interface Task {
  id: string;
  text: string;
  quadrant: 1 | 2 | 3 | 4; // 1=Do Now, 2=Schedule, 3=Delegate, 4=Drop
  createdAt: string;
}

interface TaskRow extends RowDataPacket {
  id: string;
  text: string;
  quadrant: number;
  createdAt: string;
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    text: row.text,
    quadrant: row.quadrant as Task["quadrant"],
    createdAt: row.createdAt,
  };
}

async function requireUserId(username: string): Promise<string> {
  const userId = await getUserIdByUsername(username);
  if (!userId) {
    throw new Error(`Cannot find user for username: ${username}`);
  }
  return userId;
}

export async function getTasksForUser(username: string): Promise<Task[]> {
  const userId = await getUserIdByUsername(username);
  if (!userId) return [];

  const rows = await queryRows<TaskRow>(
    `
      SELECT
        id,
        text,
        quadrant,
        created_at AS createdAt
      FROM tactics_tasks
      WHERE user_id = ?
      ORDER BY created_at ASC
    `,
    [userId]
  );

  return rows.map(toTask);
}

export async function createTask(
  username: string,
  text: string,
  quadrant: Task["quadrant"]
): Promise<Task> {
  const userId = await requireUserId(username);
  const task: Task = {
    id: crypto.randomUUID(),
    text,
    quadrant,
    createdAt: new Date().toISOString(),
  };

  await execute(
    `
      INSERT INTO tactics_tasks (id, user_id, text, quadrant, created_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    [task.id, userId, task.text, task.quadrant, task.createdAt]
  );

  return task;
}

export async function updateTask(
  username: string,
  id: string,
  patch: Partial<Pick<Task, "text" | "quadrant">>
): Promise<Task | null> {
  const userId = await getUserIdByUsername(username);
  if (!userId) return null;

  const hasText = typeof patch.text === "string";
  const hasQuadrant = typeof patch.quadrant !== "undefined";

  if (!hasText && !hasQuadrant) {
    const rows = await queryRows<TaskRow>(
      `
        SELECT
          id,
          text,
          quadrant,
          created_at AS createdAt
        FROM tactics_tasks
        WHERE id = ? AND user_id = ?
        LIMIT 1
      `,
      [id, userId]
    );
    return rows[0] ? toTask(rows[0]) : null;
  }

  const updates: string[] = [];
  const params: Array<string | number | null> = [];

  if (hasText) {
    updates.push("text = ?");
    params.push(patch.text ?? null);
  }

  if (hasQuadrant) {
    updates.push("quadrant = ?");
    params.push(patch.quadrant ?? null);
  }

  params.push(id, userId);

  const result = await execute(
    `
      UPDATE tactics_tasks
      SET ${updates.join(", ")}
      WHERE id = ? AND user_id = ?
    `,
    params
  );

  if (result.affectedRows === 0) return null;

  const rows = await queryRows<TaskRow>(
    `
      SELECT
        id,
        text,
        quadrant,
        created_at AS createdAt
      FROM tactics_tasks
      WHERE id = ? AND user_id = ?
      LIMIT 1
    `,
    [id, userId]
  );

  return rows[0] ? toTask(rows[0]) : null;
}

export async function deleteTask(username: string, id: string): Promise<boolean> {
  const userId = await getUserIdByUsername(username);
  if (!userId) return false;

  const result = await execute(
    `
      DELETE FROM tactics_tasks
      WHERE id = ? AND user_id = ?
    `,
    [id, userId]
  );

  return result.affectedRows > 0;
}

