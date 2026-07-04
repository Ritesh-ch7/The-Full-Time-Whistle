/**
 * MySQL-backed store for the Dugout note-taking pad.
 */

import { type RowDataPacket } from "mysql2";
import { execute, queryRows } from "@/lib/db";
import { getUserIdByUsername } from "@/lib/users-store";

// ── Types ────────────────────────────────────────────────────────────────────

export type BlockType =
  | "text"
  | "heading1"
  | "heading2"
  | "bullet"
  | "checklist"
  | "divider"
  | "code"
  | "image";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export interface DugoutPage {
  id: string;
  title: string;
  blocks: Block[];
  createdAt: string;
  updatedAt: string;
}

export interface DugoutWorkspace {
  pages: DugoutPage[];
  activePageId: string;
}

const UNTITLED_TITLE = "Untitled page";

interface DugoutPageRow extends RowDataPacket {
  id: string;
  title: string;
  blocksJson: string;
  createdAt: string;
  updatedAt: string;
}

interface WorkspaceRow extends RowDataPacket {
  activePageId: string | null;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function nowIso(): string {
  return new Date().toISOString();
}

function makeDefaultBlock(): Block {
  return { id: crypto.randomUUID(), type: "text", content: "" };
}

function makeBlankPage(title = UNTITLED_TITLE): DugoutPage {
  const now = nowIso();
  return {
    id: crypto.randomUUID(),
    title,
    blocks: [makeDefaultBlock()],
    createdAt: now,
    updatedAt: now,
  };
}

function isBlockType(value: unknown): value is BlockType {
  return (
    value === "text" ||
    value === "heading1" ||
    value === "heading2" ||
    value === "bullet" ||
    value === "checklist" ||
    value === "divider" ||
    value === "code" ||
    value === "image"
  );
}

function normaliseBlocks(rawBlocks: unknown): Block[] {
  if (!Array.isArray(rawBlocks)) return [makeDefaultBlock()];

  const blocks = rawBlocks.map((raw) => {
    const item = raw as Partial<Block>;
    const type = isBlockType(item.type) ? item.type : "text";
    const content = typeof item.content === "string" ? item.content : "";
    const checked = type === "checklist" ? Boolean(item.checked) : undefined;

    return {
      id: typeof item.id === "string" ? item.id : crypto.randomUUID(),
      type,
      content,
      checked,
    } satisfies Block;
  });

  return blocks.length > 0 ? blocks : [makeDefaultBlock()];
}

function deriveTitle(blocks: Block[]): string {
  const heading = blocks.find(
    (block) =>
      (block.type === "heading1" || block.type === "heading2") && block.content.trim().length > 0
  );
  if (heading) return heading.content.trim().slice(0, 80);

  const firstText = blocks.find((block) => block.content.trim().length > 0);
  if (firstText) return firstText.content.trim().slice(0, 80);

  return UNTITLED_TITLE;
}

function isUntitledTitle(title: string): boolean {
  return title.trim().toLowerCase() === UNTITLED_TITLE.toLowerCase();
}

function sortPagesByCreatedAtDesc(pages: DugoutPage[]): DugoutPage[] {
  return [...pages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function serialiseBlocks(blocks: Block[]): string {
  return JSON.stringify(normaliseBlocks(blocks));
}

function parseBlocks(raw: string): Block[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return normaliseBlocks(parsed);
  } catch {
    return [makeDefaultBlock()];
  }
}

function rowToPage(row: DugoutPageRow): DugoutPage {
  const blocks = parseBlocks(row.blocksJson);
  const trimmedTitle = row.title?.trim() ?? "";

  return {
    id: row.id,
    title: trimmedTitle.length > 0 ? trimmedTitle.slice(0, 120) : deriveTitle(blocks),
    blocks,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function trimTitle(title: string | undefined): string {
  if (typeof title !== "string") return "";
  return title.trim().slice(0, 120);
}

async function getPagesForUserId(userId: string): Promise<DugoutPage[]> {
  const rows = await queryRows<DugoutPageRow>(
    `
      SELECT
        id,
        title,
        blocks_json AS blocksJson,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM dugout_pages
      WHERE user_id = ?
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return rows.map(rowToPage);
}

async function getWorkspaceActivePageId(userId: string): Promise<string | null> {
  const rows = await queryRows<WorkspaceRow>(
    `
      SELECT active_page_id AS activePageId
      FROM dugout_workspaces
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId]
  );

  return rows[0]?.activePageId ?? null;
}

async function upsertWorkspace(userId: string, activePageId: string): Promise<void> {
  await execute(
    `
      INSERT INTO dugout_workspaces (user_id, active_page_id, updated_at)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        active_page_id = VALUES(active_page_id),
        updated_at = VALUES(updated_at)
    `,
    [userId, activePageId, nowIso()]
  );
}

async function insertPage(userId: string, page: DugoutPage): Promise<void> {
  await execute(
    `
      INSERT INTO dugout_pages (id, user_id, title, blocks_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [page.id, userId, page.title, serialiseBlocks(page.blocks), page.createdAt, page.updatedAt]
  );
}

async function getPageById(userId: string, pageId: string): Promise<DugoutPage | null> {
  const rows = await queryRows<DugoutPageRow>(
    `
      SELECT
        id,
        title,
        blocks_json AS blocksJson,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM dugout_pages
      WHERE user_id = ? AND id = ?
      LIMIT 1
    `,
    [userId, pageId]
  );

  return rows[0] ? rowToPage(rows[0]) : null;
}

async function ensureWorkspace(userId: string): Promise<DugoutWorkspace> {
  let pages = await getPagesForUserId(userId);

  if (pages.length === 0) {
    const blank = makeBlankPage();
    await insertPage(userId, blank);
    await upsertWorkspace(userId, blank.id);
    return { pages: [blank], activePageId: blank.id };
  }

  let activePageId = await getWorkspaceActivePageId(userId);
  if (!activePageId || !pages.some((page) => page.id === activePageId)) {
    activePageId = pages[0].id;
    await upsertWorkspace(userId, activePageId);
  }

  pages = sortPagesByCreatedAtDesc(pages);
  return { pages, activePageId };
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function getWorkspaceForUser(username: string): Promise<DugoutWorkspace> {
  const userId = await getUserIdByUsername(username);
  if (!userId) {
    const blank = makeBlankPage();
    return { pages: [blank], activePageId: blank.id };
  }

  return ensureWorkspace(userId);
}

export async function createPageForUser(
  username: string,
  title = UNTITLED_TITLE
): Promise<DugoutPage> {
  const userId = await getUserIdByUsername(username);
  const pageTitle = trimTitle(title) || UNTITLED_TITLE;
  const page = makeBlankPage(pageTitle);

  if (!userId) {
    return page;
  }

  await insertPage(userId, page);
  await upsertWorkspace(userId, page.id);
  return page;
}

export async function setActivePageForUser(
  username: string,
  pageId: string
): Promise<DugoutWorkspace> {
  const userId = await getUserIdByUsername(username);
  if (!userId) {
    const blank = makeBlankPage();
    return { pages: [blank], activePageId: blank.id };
  }

  const page = await getPageById(userId, pageId);
  if (!page) {
    return ensureWorkspace(userId);
  }

  await upsertWorkspace(userId, page.id);
  return ensureWorkspace(userId);
}

export async function savePageForUser(
  username: string,
  pageId: string,
  blocks: Block[],
  title?: string
): Promise<DugoutPage> {
  const userId = await getUserIdByUsername(username);
  const normalisedBlocks = normaliseBlocks(blocks);
  const titleFromPayload = trimTitle(title);
  const derived = deriveTitle(normalisedBlocks);
  const now = nowIso();

  if (!userId) {
    return {
      id: pageId,
      title: titleFromPayload || derived,
      blocks: normalisedBlocks,
      createdAt: now,
      updatedAt: now,
    };
  }

  const existing = await getPageById(userId, pageId);

  if (!existing) {
    const created: DugoutPage = {
      id: pageId,
      title:
        titleFromPayload.length > 0 && !isUntitledTitle(titleFromPayload)
          ? titleFromPayload
          : derived,
      blocks: normalisedBlocks,
      createdAt: now,
      updatedAt: now,
    };

    await insertPage(userId, created);
    await upsertWorkspace(userId, created.id);
    return created;
  }

  const updatedTitle =
    titleFromPayload.length > 0 && !isUntitledTitle(titleFromPayload)
      ? titleFromPayload
      : isUntitledTitle(existing.title)
        ? derived
        : existing.title;

  await execute(
    `
      UPDATE dugout_pages
      SET title = ?, blocks_json = ?, updated_at = ?
      WHERE user_id = ? AND id = ?
    `,
    [updatedTitle, serialiseBlocks(normalisedBlocks), now, userId, pageId]
  );

  await upsertWorkspace(userId, pageId);

  return {
    ...existing,
    title: updatedTitle,
    blocks: normalisedBlocks,
    updatedAt: now,
  };
}

export async function deletePageForUser(
  username: string,
  pageId: string
): Promise<DugoutWorkspace | null> {
  const userId = await getUserIdByUsername(username);
  if (!userId) return null;

  const page = await getPageById(userId, pageId);
  if (!page) return null;

  await execute(
    `
      DELETE FROM dugout_pages
      WHERE user_id = ? AND id = ?
    `,
    [userId, pageId]
  );

  let pages = await getPagesForUserId(userId);

  if (pages.length === 0) {
    const blank = makeBlankPage();
    await insertPage(userId, blank);
    await upsertWorkspace(userId, blank.id);
    return { pages: [blank], activePageId: blank.id };
  }

  pages = sortPagesByCreatedAtDesc(pages);

  let activePageId = await getWorkspaceActivePageId(userId);
  if (!activePageId || activePageId === pageId || !pages.some((p) => p.id === activePageId)) {
    activePageId = pages[0].id;
    await upsertWorkspace(userId, activePageId);
  }

  return { pages, activePageId };
}
