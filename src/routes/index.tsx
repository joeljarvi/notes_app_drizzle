import {
  useMutation,
  useSuspenseQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { addNote, getNotes } from "./api/notes";
import { Note } from "~/types/note";

const notesQueryOptions = () => ({
  queryKey: ["notes"],
  queryFn: getNotes,
});

export const Route = createFileRoute("/")({
  loader: async ({ context }) =>
    await context.queryClient.ensureQueryData(notesQueryOptions()),
  component: RouteComponent,
});

function RouteComponent() {
  const { data: notes } = useSuspenseQuery(notesQueryOptions());
  const queryClient = useQueryClient();

  const addNoteMutation = useMutation<
    Note,
    Error,
    { title: string; content: string }
  >({
    mutationFn: (newNote) => addNote({ data: newNote }),
    onSuccess: (newNote) => {
      queryClient.setQueryData<Note[]>(["notes"], (oldNotes = []) => [
        ...(oldNotes || []),
        newNote,
      ]);
      setTitle("");
      setContent("");
    },
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  return (
    <div className="flex flex-col justify-start gap-4 p-24 items-center min-h-screen">
      <input
        type="text"
        placeholder="Title"
        className="w-[400px] px-2 rounded-lg"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Content"
        className="w-[400px] px-2 rounded-lg"
        rows={5}
      />

      <button
        onClick={() => {
          if (title.trim()) {
            addNoteMutation.mutate({
              title: title.trim(),
              content: content.trim(),
            });
          }
        }}
        disabled={!title.trim() || addNoteMutation.isPending}
        className="flex w-[400px] justify-center items-center border-white border rounded-lg p-2"
      >
        {addNoteMutation.isPending ? "Adding..." : "Add Note"}
      </button>

      {notes?.map((note) => (
        <article
          key={note.id}
          className="flex flex-col w-[400px] gap-4 bg-white text-black p-2 rounded-lg justify-start"
        >
          <Link
            to="/notes/$noteId"
            params={{ noteId: note.id.toString() }}
            className="font-bold hover:underline"
          >
            {note.title}
          </Link>

          <p>{note.content}</p>
        </article>
      ))}
    </div>
  );
}
