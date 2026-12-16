import 'server-only';
import { randomBytes } from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  linkClicksTable,
  linksTable,
  type Link,
  type NewLinkClick,
} from '@/db/schema';

const CODE_ALPHABET =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const GENERATED_CODE_LENGTH = 7;
const MAX_GENERATION_ATTEMPTS = 5;
const UNIQUE_VIOLATION = '23505';

function generateShortCode(): string {
  const bytes = randomBytes(GENERATED_CODE_LENGTH);
  return Array.from(
    bytes,
    (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length],
  ).join('');
}

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 3 && current; depth++) {
    if (
      typeof current === 'object' &&
      (current as { code?: unknown }).code === UNIQUE_VIOLATION
    ) {
      return true;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

export async function getLinkByShortCode(shortCode: string) {
  const [link] = await db
    .select({ id: linksTable.id, originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1);

  return link ?? null;
}

export async function recordLinkClick(
  linkId: number,
  click: Pick<NewLinkClick, 'referrer' | 'userAgent' | 'country'>,
): Promise<void> {
  await db.batch([
    db
      .update(linksTable)
      .set({ clickCount: sql`${linksTable.clickCount} + 1` })
      .where(eq(linksTable.id, linkId)),
    db.insert(linkClicksTable).values({ linkId, ...click }),
  ]);
}

export async function getLinksByUserId(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

/**
 * Inserts a link. With a custom `shortCode`, returns `null` if it is already
 * taken. Without one, a random code is generated (retrying on collisions).
 */
export async function insertLink(
  userId: string,
  values: { originalUrl: string; shortCode?: string },
): Promise<Link | null> {
  const attempts = values.shortCode ? 1 : MAX_GENERATION_ATTEMPTS;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const [link] = await db
      .insert(linksTable)
      .values({
        userId,
        originalUrl: values.originalUrl,
        shortCode: values.shortCode ?? generateShortCode(),
      })
      .onConflictDoNothing({ target: linksTable.shortCode })
      .returning();

    if (link) return link;
  }

  return null;
}

export type UpdateLinkResult =
  | { status: 'updated'; link: Link }
  | { status: 'not-found' }
  | { status: 'short-code-taken' };

export async function updateLink(
  userId: string,
  id: number,
  values: { originalUrl: string; shortCode: string },
): Promise<UpdateLinkResult> {
  try {
    const [link] = await db
      .update(linksTable)
      .set({ originalUrl: values.originalUrl, shortCode: values.shortCode })
      .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
      .returning();

    return link ? { status: 'updated', link } : { status: 'not-found' };
  } catch (error) {
    if (isUniqueViolation(error)) return { status: 'short-code-taken' };
    throw error;
  }
}

/** Returns `true` if a link owned by the user was deleted. */
export async function deleteLink(userId: string, id: number): Promise<boolean> {
  const deleted = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });

  return deleted.length > 0;
}
