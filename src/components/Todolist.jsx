export default function TodoList({ todos, onDelete, onEdit }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>
          {todo.title}
          <button onClick={() => onEdit(todo)}>Editar</button>
          <button onClick={() => onDelete(todo.id)}>Eliminar</button>
        </li>
      ))}
    </ul>
  );
}
