export default function TodoList({ todos, onDelete, onEdit, loading }) {
  if (loading) {
    return <div className="loading-overlay">Cargando usuarios…</div>
  }

  if (todos.length === 0) {
    return <div className="loading-overlay">No hay usuarios para mostrar.</div>
  }

  return (
    <table className="user-table">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Email</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {todos.map((user) => (
          <tr key={user.id} className={!user.is_active ? 'inactive' : ''}>
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>{user.is_active ? 'Activo' : 'Inactivo'}</td>
            <td>
              <button className="edit-button" onClick={() => onEdit(user)} disabled={!user.is_active}>
                Editar
              </button>
              <button className="delete-button" onClick={() => onDelete(user.id)} disabled={!user.is_active}>
                Inactivar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
