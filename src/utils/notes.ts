// src/utils/notes.ts
import { queryOptions } from "@tanstack/react-query";
import { getNotes, getNote } from "~/routes/api/notes";
import { Note } from "~/types/note";

export const notesQueryOptions = () => {
  return queryOptions<Note[]>({
    queryKey: ["notes"],
    queryFn: () => getNotes(),
  });
};

export const noteQueryOptions = (id: number) =>
  queryOptions<Note>({
    queryKey: ["notes", id],
    queryFn: async () => {
      const note = await getNote({ data: { id } });
      if (!note) {
        throw new Error(`Note with ID ${id} not found`);
      }
      return note;
    },
  });
