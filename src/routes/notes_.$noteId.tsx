import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { editNote, deleteNote } from "~/routes/api/notes";
import { Note } from "~/types/note";
import { noteQueryOptions } from "~/utils/notes";

export const Route = createFileRoute("/notes_/$noteId")({
  loader: async ({ context, params }) => {
    const noteId = parseInt(params.noteId);
    await context.queryClient.ensureQueryData(noteQueryOptions(noteId));
  },
  component: RouteComponent,
});

function RouteComponent() {
  const queryClient = useQueryClient();
  const { noteId } = Route.useParams();
  const id = parseInt(noteId);

  const { data: note } = useSuspenseQuery(noteQueryOptions(id));

  const [title, setTitle] = useState<string>(note.title ?? "");
  const [content, setContent] = useState<string>(note.content ?? "");

  const updateMutation = useMutation({
    mutationFn: (newNote: { title: string; content: string }) =>
      editNote({
        data: { id, title: newNote.title, content: newNote.content },
      }),
    onMutate: async (newNote) => {
      await queryClient.cancelQueries({ queryKey: ["notes", id] });
      const previousNote = queryClient.getQueryData(["notes", id]) as Note;

      queryClient.setQueryData(["notes", id], { ...previousNote, ...newNote });
      return { previousNote };
    },
    onError: (err, newNote, context) => {
      if (context?.previousNote) {
        queryClient.setQueryData(["notes", id], context.previousNote);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", id] });
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteNote({ data: { id } }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["notes"] });
      const previousNotes = queryClient.getQueryData(["notes"]) as Note[];
      queryClient.setQueryData(
        ["notes"],
        previousNotes.filter((n) => n.id !== id)
      );
      return { previousNotes };
    },
    onError: (err, newNote, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(["notes"], context.previousNotes);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  return (
    <div className="flex flex-col justify-start gap-4 p-24 items-center">
      <div className="flex flex-col gap-4 shadow-lg p-4 rounded-lg">
        <div className="flex w-[400px] justify-between">
          <Link to="/">Back</Link>

          <button
            onClick={() => deleteMutation.mutate()}
            className="flex p-1 justify-center items-center bg-red-500 rounded-lg text-white"
          >
            Delete
          </button>
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-[400px] bg-gray-100 px-2 rounded-lg"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-[400px] bg-gray-100 px-2 rounded-lg"
        />

        <button
          onClick={() => updateMutation.mutate({ title, content })}
          className="flex w-[400px] border bg-indigo-600 text-white p-2 justify-center items-center rounded-lg"
        >
          Update Note
        </button>
      </div>
    </div>
  );
}
