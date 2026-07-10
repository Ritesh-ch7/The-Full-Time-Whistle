import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

type QueryParam = string | number | boolean | null;

declare global {
  var __portfolioMySqlPool: Pool | undefined;
  var __portfolioMySqlSchemaPromise: Promise<void> | undefined;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getPool(): Pool {
  if (!globalThis.__portfolioMySqlPool) {
    globalThis.__portfolioMySqlPool = mysql.createPool({
      host: requireEnv("MYSQL_HOST"),
      port: Number(process.env.MYSQL_PORT ?? "3306"),
      user: requireEnv("MYSQL_USER"),
      password: process.env.MYSQL_PASSWORD ?? "",
      database: requireEnv("MYSQL_DATABASE"),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
    });
  }

  return globalThis.__portfolioMySqlPool;
}

async function ensureSchemaInternal(): Promise<void> {
  const pool = getPool();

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

export async function ensureDbReady(): Promise<void> {
  if (!globalThis.__portfolioMySqlSchemaPromise) {
    globalThis.__portfolioMySqlSchemaPromise = ensureSchemaInternal().catch((error) => {
      globalThis.__portfolioMySqlSchemaPromise = undefined;
      throw error;
    });
  }

  await globalThis.__portfolioMySqlSchemaPromise;
}

export async function queryRows<T extends RowDataPacket>(
  sql: string,
  params: QueryParam[] = []
): Promise<T[]> {
  await ensureDbReady();
  const [rows] = await getPool().query<RowDataPacket[]>(sql, params);
  return rows as T[];
}

export async function execute(sql: string, params: QueryParam[] = []): Promise<ResultSetHeader> {
  await ensureDbReady();
  const [result] = await getPool().execute<ResultSetHeader>(sql, params);
  return result;
}
