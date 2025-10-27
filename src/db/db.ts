import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";
import { notesTable } from "./schema";
import { NewNoteInput } from "~/types/note";
import { desc, eq } from "drizzle-orm";

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL!,
  connectionLimit: 10,
});

export const db = drizzle(pool, { schema, mode: "default" });

export async function getNotesDb() {
  return await db.select().from(notesTable).orderBy(desc(notesTable.createdAt)); // Hämta alla notes i notesTable. sorterat efter createdAt
}

export async function getNoteById(id: number) {
  const note = await db.select().from(notesTable).where(eq(notesTable.id, id));
  return note[0];
}

export async function addNoteDb(note: NewNoteInput) {
  const [insertedNote] = await db.insert(notesTable).values(note); // Vart datan ska läggas

  const id = insertedNote.insertId;
  const noteResult = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.id, id));

  return noteResult[0];
}

export async function editNoteDb(id: number, note: NewNoteInput) {
  await db
    .update(notesTable)
    .set({
      title: note.title,
      content: note.content,
    })
    .where(eq(notesTable.id, id));

  const noteResult = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.id, id));

  return noteResult[0];
}

export async function deleteNoteDb(id: number) {
  await db.delete(notesTable).where(eq(notesTable.id, id));
}
