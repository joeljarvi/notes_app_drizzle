import {
  int,
  text,
  mysqlTable,
  varchar,
  timestamp,
} from "drizzle-orm/mysql-core";

export const notesTable = mysqlTable("notes_table", {
  id: int().primaryKey().autoincrement().notNull(),
  title: varchar({ length: 255 }).notNull(),
  content: text().notNull(),
  createdAt: timestamp().defaultNow().notNull(),
});
