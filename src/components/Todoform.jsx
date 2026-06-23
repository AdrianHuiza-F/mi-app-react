import { useState, useEffect } from 'react'

export default function TodoForm({ onAdd, editing, onUpdate, onCancel }) {
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (editing) setTitle(editing.title);
    else setTitle("");
  }, [editing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) onUpdate(editing.id, { ...editing, title });
    else onAdd({ title, completed: false });
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <button type="submit">{editing ? "Guardar" : "Agregar"}</button>
    </form>
  );
}
