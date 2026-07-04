import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function nowIso() {
  return new Date().toISOString();
}

function readJson(relativePath, fallback) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) return fallback;

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function makeDefaultBlock() {
  return { id: crypto.randomUUID(), type: "text", content: "" };
}

function normalizeBlocks(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return [makeDefaultBlock()];

  const validTypes = new Set([
    "text",
    "heading1",
    "heading2",
    "bullet",
    "checklist",
    "divider",
    "code",
    "image",
  ]);

  return raw.map((item) => {
    const type = validTypes.has(item?.type) ? item.type : "text";
    return {
      id: typeof item?.id === "string" ? item.id : crypto.randomUUID(),
      type,
      content: typeof item?.content === "string" ? item.content : "",
      checked: type === "checklist" ? Boolean(item?.checked) : undefined,
    };
  });
}

function deriveTitle(blocks) {
  const heading = blocks.find(
    (block) =>
      (block.type === "heading1" || block.type === "heading2") && block.content.trim().length > 0
  );
  if (heading) return heading.content.trim().slice(0, 80);

  const firstText = blocks.find((block) => block.content.trim().length > 0);
  if (firstText) return firstText.content.trim().slice(0, 80);

  return "Untitled page";
}

async function ensureSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id CHAR(36) PRIMARY KEY,
      username VARCHAR(64) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at VARCHAR(32) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tactics_tasks (
      id CHAR(36) PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      text TEXT NOT NULL,
      quadrant TINYINT NOT NULL,
      created_at VARCHAR(32) NOT NULL,
      INDEX idx_tactics_user_created (user_id, created_at),
      CONSTRAINT fk_tactics_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dugout_pages (
      id CHAR(36) PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      title VARCHAR(120) NOT NULL,
      blocks_json LONGTEXT NOT NULL,
      created_at VARCHAR(32) NOT NULL,
      updated_at VARCHAR(32) NOT NULL,
      INDEX idx_dugout_user_created (user_id, created_at),
      CONSTRAINT fk_dugout_pages_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dugout_workspaces (
      user_id CHAR(36) PRIMARY KEY,
      active_page_id CHAR(36) NULL,
      updated_at VARCHAR(32) NOT NULL,
      CONSTRAINT fk_dugout_workspace_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_dugout_workspace_page
        FOREIGN KEY (active_page_id)
        REFERENCES dugout_pages(id)
        ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
}

async function main() {
  const pool = mysql.createPool({
    host: requireEnv("MYSQL_HOST"),
    port: Number(process.env.MYSQL_PORT ?? "3306"),
    user: requireEnv("MYSQL_USER"),
    password: process.env.MYSQL_PASSWORD ?? "",
    database: requireEnv("MYSQL_DATABASE"),
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    charset: "utf8mb4",
  });

  await ensureSchema(pool);

  const users = readJson("data/users.json", []);
  const tactics = readJson("data/tactics.json", {});
  const dugout = readJson("data/dugout.json", {});

  const usernameToUserId = new Map();

  for (const user of users) {
    if (!user?.username || !user?.passwordHash) continue;

    const id = typeof user.id === "string" ? user.id : crypto.randomUUID();
    const createdAt = typeof user.createdAt === "string" ? user.createdAt : nowIso();

    await pool.execute(
      `
        INSERT INTO users (id, username, password_hash, created_at)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          password_hash = VALUES(password_hash),
          created_at = VALUES(created_at)
      `,
      [id, user.username, user.passwordHash, createdAt]
    );

    const [rows] = await pool.query(
      `SELECT id FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1`,
      [user.username]
    );
    if (Array.isArray(rows) && rows[0]?.id) {
      usernameToUserId.set(user.username.toLowerCase(), rows[0].id);
    }
  }

  for (const [username, taskList] of Object.entries(tactics)) {
    const userId = usernameToUserId.get(username.toLowerCase());
    if (!userId || !Array.isArray(taskList)) continue;

    for (const task of taskList) {
      if (!task?.id || typeof task?.text !== "string") continue;
      const createdAt = typeof task?.createdAt === "string" ? task.createdAt : nowIso();
      const quadrant = [1, 2, 3, 4].includes(task?.quadrant) ? task.quadrant : 1;

      await pool.execute(
        `
          INSERT INTO tactics_tasks (id, user_id, text, quadrant, created_at)
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            text = VALUES(text),
            quadrant = VALUES(quadrant),
            created_at = VALUES(created_at)
        `,
        [task.id, userId, task.text, quadrant, createdAt]
      );
    }
  }

  for (const [username, workspace] of Object.entries(dugout)) {
    const userId = usernameToUserId.get(username.toLowerCase());
    if (!userId || typeof workspace !== "object" || workspace === null) continue;

    const pages = Array.isArray(workspace.pages)
      ? workspace.pages
      : Array.isArray(workspace.blocks)
        ? [
            {
              id: crypto.randomUUID(),
              title: deriveTitle(normalizeBlocks(workspace.blocks)),
              blocks: workspace.blocks,
              createdAt: workspace.updatedAt,
              updatedAt: workspace.updatedAt,
            },
          ]
        : [];

    let activePageId = typeof workspace.activePageId === "string" ? workspace.activePageId : null;

    for (const page of pages) {
      const blocks = normalizeBlocks(page.blocks);
      const title =
        typeof page.title === "string" && page.title.trim().length > 0
          ? page.title.trim().slice(0, 120)
          : deriveTitle(blocks);
      const createdAt = typeof page.createdAt === "string" ? page.createdAt : nowIso();
      const updatedAt = typeof page.updatedAt === "string" ? page.updatedAt : nowIso();
      const pageId = typeof page.id === "string" ? page.id : crypto.randomUUID();

      await pool.execute(
        `
          INSERT INTO dugout_pages (id, user_id, title, blocks_json, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            blocks_json = VALUES(blocks_json),
            updated_at = VALUES(updated_at)
        `,
        [pageId, userId, title, JSON.stringify(blocks), createdAt, updatedAt]
      );

      if (!activePageId) activePageId = pageId;
    }

    const [pageRows] = await pool.query(
      `
        SELECT id
        FROM dugout_pages
        WHERE user_id = ?
        ORDER BY created_at DESC
      `,
      [userId]
    );

    const firstPageId = Array.isArray(pageRows) && pageRows[0]?.id ? pageRows[0].id : null;
    const selectedActive = activePageId && Array.isArray(pageRows) && pageRows.some((row) => row.id === activePageId)
      ? activePageId
      : firstPageId;

    if (selectedActive) {
      await pool.execute(
        `
          INSERT INTO dugout_workspaces (user_id, active_page_id, updated_at)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE
            active_page_id = VALUES(active_page_id),
            updated_at = VALUES(updated_at)
        `,
        [userId, selectedActive, nowIso()]
      );
    }
  }

  await pool.end();
  console.log("Migration complete: JSON data imported into MySQL.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
