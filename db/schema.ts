import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Clerk user ID of the owner
    userId: varchar({ length: 255 }).notNull(),
    shortCode: varchar({ length: 32 }).notNull().unique(),
    originalUrl: text().notNull(),
    clickCount: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);

export const linkClicksTable = pgTable(
  "link_clicks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer()
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    clickedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    referrer: text(),
    userAgent: text(),
    country: varchar({ length: 2 }),
  },
  (table) => [
    index("link_clicks_link_id_clicked_at_idx").on(table.linkId, table.clickedAt),
  ],
);

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type LinkClick = typeof linkClicksTable.$inferSelect;
export type NewLinkClick = typeof linkClicksTable.$inferInsert;
