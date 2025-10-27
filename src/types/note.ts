export type Note = {
  title: string;
  content?: string;
  id: number;
  createdAt: Date;
};

export type NewNoteInput = {
  title: string;
  content: string;
};
