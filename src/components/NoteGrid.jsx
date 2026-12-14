import NoteCard from './NoteCard';

/**
 * Grid responsif untuk menampilkan daftar catatan menggunakan NoteCard.
 */
export default function NoteGrid({ notes = [] }) {
  if (!Array.isArray(notes) || notes.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Daftar catatan"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {notes.map((note, index) => (
        <NoteCard
          key={note.id ?? `${note.title ?? 'note'}-${note.createdAt ?? index}-${index}`}
          note={note}
          index={index}
        />
      ))}
    </section>
  );
}
