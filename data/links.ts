import 'server-only';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { linkClicksTable, linksTable, type NewLinkClick } from '@/db/schema';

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
