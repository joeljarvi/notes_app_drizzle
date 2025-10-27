// src/routes/api/notes.ts
import {
  addNoteDb,
  getNotesDb,
  getNoteById,
  editNoteDb,
  deleteNoteDb,
} from "~/db/db";
import { NewNoteInput } from "~/types/note";
import { createServerFn } from "@tanstack/react-start";

// Fetch all notes
export const getNotes = createServerFn({ method: "GET" }).handler(async () => {
  return await getNotesDb();
});

// Fetch single note by ID
export const getNote = createServerFn({ method: "GET" })
  .inputValidator((input: { id: number }) => {
    if (!input.id || typeof input.id !== "number") {
      throw new Error("Valid ID is required");
    }
    return input;
  })
  .handler(async ({ data }) => {
    return await getNoteById(data.id);
  });

// Delete note
export const deleteNote = createServerFn({ method: "POST" })
  .inputValidator((input: { id: number }) => {
    if (!input.id || typeof input.id !== "number") {
      throw new Error("Valid ID is required");
    }
    return input;
  })
  .handler(async ({ data }) => {
    return await deleteNoteDb(data.id);
  });

// Edit note
export const editNote = createServerFn({ method: "POST" })
  .inputValidator((input: { id: number; title: string; content?: string }) => {
    if (!input.id || typeof input.id !== "number") {
      throw new Error("Valid ID is required");
    }
    const title = input.title?.trim();
    if (!title) throw new Error("Title is required");
    return {
      id: input.id,
      title,
      content: typeof input.content === "string" ? input.content.trim() : "",
    };
  })
  .handler(async ({ data }) => {
    return await editNoteDb(data.id, {
      title: data.title,
      content: data.content,
    });
  });

// Add new note
export const addNote = createServerFn({ method: "POST" })
  .inputValidator((input: { title: string; content?: string }) => {
    if (!input || typeof input !== "object") throw new Error("Invalid payload");
    const title = input.title?.trim();
    if (!title) throw new Error("Title is required");
    return {
      title,
      content: typeof input.content === "string" ? input.content.trim() : "",
    };
  })
  .handler(async ({ data }) => {
    return await addNoteDb(data as NewNoteInput);
  });
