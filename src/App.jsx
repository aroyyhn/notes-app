import { useState, useTransition, useDeferredValue } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import useFetch from "./hooks/useFetch";

export default function App() {
  const [notes, setNotes] = useLocalStorage("notes", []);
  const [text, setText] = useState("");
  const deferredText = useDeferredValue(text); // biar input tidak lag

  const [isPending, startTransition] = useTransition();
  const { fetchData, loading } = useFetch(
    "https://jsonplaceholder.typicode.com/posts",
    { method: "POST" }
  );

  const handleAdd = () => {
    if (!text.trim()) return;
    const newNote = { id: Date.now(), content: text };

    startTransition(async () => {
      setNotes([...notes, newNote]);
      await fetchData(newNote); // sinkron ke API dummy
    });

    setText("");
  };

  const handleDelete = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const handleEdit = (id, newContent) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, content: newContent } : n)));
  };

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <div className="max-w-xl mx-auto bg-white border p-6">
        <h1 className="text-xl font-bold mb-4">📝 Catatan Online</h1>

        <textarea
          className="w-full p-2 border rounded mb-2"
          rows="3"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis catatan..."
        />

        <button
          onClick={handleAdd}
          disabled={isPending || loading}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          {isPending || loading ? "Menyimpan..." : "Tambah"}
        </button>

        <ul className="mt-4 space-y-2">
          {notes.map((note) => (
            <li key={note.id} className="p-3 border rounded flex justify-between">
              <EditableNote
                note={note}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function EditableNote({ note, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(note.content);

  const saveEdit = () => {
    onEdit(note.id, value);
    setEditing(false);
  };

  return editing ? (
    <div className="flex gap-2 w-full">
      <input
        className="flex-1 p-2 border rounded"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button onClick={saveEdit} className="px-2 bg-green-500 text-white rounded">
        ✔
      </button>
    </div>
  ) : (
    <div className="flex justify-between w-full">
      <span>{note.content}</span>
      <div className="flex gap-2">
        <button onClick={() => setEditing(true)} className="px-2 bg-yellow-500 text-white rounded">
          Edit
        </button>
        <button onClick={() => onDelete(note.id)} className="px-2 bg-red-500 text-white rounded">
          Hapus
        </button>
      </div>
    </div>
  );
}
