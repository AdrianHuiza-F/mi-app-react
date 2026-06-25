import { useState, useEffect } from 'react'
import TodoForm from './components/Todoform'
import TodoList from './components/Todolist'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function App() {
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(1)
  const [limit] = useState(2)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const showMessage = (text) => {
    setMessage(text)
    setError('')
    window.setTimeout(() => setMessage(''), 4000)
  }

  const showError = (text) => {
    setError(text)
    setMessage('')
    window.setTimeout(() => setError(''), 6000)
  }

  const fetchUsers = async (pageNumber = 1, query = search) => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams({ page: pageNumber.toString(), limit: limit.toString() })
    if (query) params.set('search', query)

    try {
      const res = await fetch(`${API_URL}/users?${params.toString()}`)
      if (!res.ok) throw new Error(`Error cargando usuarios: ${res.statusText}`)
      const data = await res.json()
      setUsers(data.data)
      setTotal(data.total)
      setPage(data.page)
    } catch (err) {
      showError(err.message || 'No se pudo conectar al servidor')
      setUsers([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers(1, '')
  }, [])

  const handleSearch = (event) => {
    const value = event.target.value
    setSearch(value)
    fetchUsers(1, value)
  }

  const handleAdd = async (user) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      })
      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.message || 'Error al crear el usuario')
      }
      await fetchUsers(1, search)
      showMessage('Usuario agregado correctamente')
    } catch (err) {
      showError(err.message || 'Error al crear el usuario')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error al inactivar el usuario')
      setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, is_active: false } : user)))
      showMessage('Usuario inactivado correctamente')
    } catch (err) {
      showError(err.message || 'No se pudo inactivar el usuario')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (user) => {
    setEditing(user)
  }

  const handleUpdate = async (id, updatedUser) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      })
      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.message || 'Error al actualizar el usuario')
      }
      const data = await res.json()
      setUsers((prev) => prev.map((user) => (user.id === id ? data : user)))
      showMessage('Usuario actualizado correctamente')
      setEditing(null)
    } catch (err) {
      showError(err.message || 'No se pudo actualizar el usuario')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setEditing(null)
  }

  const handlePage = (next) => {
    const nextPage = next ? page + 1 : page - 1
    if (nextPage < 1) return
    fetchUsers(nextPage, search)
  }

  return (
    <div className="App">
      <header className="hero-card">
        <div>
          <p className="eyebrow">Panel administrativo</p>
          <h1>Gestión de Usuarios</h1>
          <p className="hero-description">
            Administra usuarios con búsqueda, paginación y edición rápida. Los nuevos usuarios se crean activos por defecto.
          </p>
        </div>
        <div className="search-card">
          <label htmlFor="search-input">Buscar usuarios</label>
          <input
            id="search-input"
            type="search"
            placeholder="Buscar por nombre o correo"
            value={search}
            onChange={handleSearch}
          />
        </div>
      </header>

      {message && <div className="message-box success">{message}</div>}
      {error && <div className="message-box error">{error}</div>}

      <div className="content-grid">
        <section className="form-panel">
          <div className="section-header">
            <h2>{editing ? 'Editar usuario' : 'Registrar nuevo usuario'}</h2>
            <p>{editing ? 'Ajusta los datos del usuario existente.' : 'Rellena y crea un usuario nuevo.'}</p>
          </div>
          <TodoForm onAdd={handleAdd} editing={editing} onUpdate={handleUpdate} onCancel={handleCancel} disabled={loading} />
        </section>

        <section className="list-panel">
          <div className="section-header">
            <h2>Usuarios</h2>
            <p>Activa la tabla para editar o inactivar usuarios existentes.</p>
          </div>
          <TodoList todos={users} onDelete={handleDelete} onEdit={handleEdit} loading={loading} />
          <div className="pagination">
            <button onClick={() => handlePage(false)} disabled={page <= 1 || loading}>
              Página anterior
            </button>
            <span>
              Página {page} / {Math.max(1, Math.ceil(total / limit))}
            </span>
            <button onClick={() => handlePage(true)} disabled={page * limit >= total || loading}>
              Página siguiente
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
