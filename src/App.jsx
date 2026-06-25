import { useState, useEffect } from 'react'
import TodoForm from './components/Todoform'
import TodoList from './components/Todolist'
import Modal from './components/ui/Modal'
import Button from './components/ui/Button'
import Toast from './components/ui/Toast'
import { Users, UserPlus, Search } from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function App() {
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(1)
  const [limit] = useState(5)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  
  // ESTADO DE VISTAS: 'list' | 'form'
  const [currentView, setCurrentView] = useState('list') 
  const [editing, setEditing] = useState(null)
  
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [deleteCandidate, setDeleteCandidate] = useState(null)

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

  // --- NAVEGACIÓN ENTRE VISTAS ---
  const goToList = () => {
    setEditing(null)
    setCurrentView('list')
  }

  const goToForm = (user = null) => {
    setEditing(user)
    setCurrentView('form')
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
      goToList()
    } catch (err) {
      showError(err.message || 'Error al crear el usuario')
    } finally {
      setLoading(false)
    }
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
      await fetchUsers(page, search)
      showMessage('Usuario actualizado correctamente')
      goToList()
    } catch (err) {
      showError(err.message || 'No se pudo actualizar el usuario')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error al eliminar el usuario')
      await fetchUsers(page, search)
      showMessage('Usuario eliminado correctamente')
    } catch (err) {
      showError(err.message || 'No se pudo eliminar el usuario')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return
    await handleDelete(deleteCandidate.id)
    setDeleteCandidate(null)
  }

  const handlePage = (next) => {
    const nextPage = next ? page + 1 : page - 1
    if (nextPage < 1) return
    fetchUsers(nextPage, search)
  }

  return (
    <div className="App">
      
      {/* HEADER PRINCIPAL Y NAVEGACIÓN */}
      <header className="app-header">
        <div className="header-titles">
          <p className="eyebrow">Panel administrativo</p>
          <h1>Gestión de Usuarios</h1>
        </div>
        
        <nav className="view-tabs">
          <button 
            className={`tab-btn ${currentView === 'list' ? 'active' : ''}`}
            onClick={goToList}
          >
            Lista de Usuarios
          </button>
          <button 
            className={`tab-btn ${currentView === 'form' ? 'active' : ''}`}
            onClick={() => goToForm()}
          >
            {editing ? 'Editando Usuario' : 'Nuevo Usuario'}
          </button>
        </nav>
      </header>

      {/* TOASTS FLOTANTES (Reemplazo de los mensajes estáticos) */}
      <div className="toast-wrapper">
        {message && <Toast message={message} type="success" onClose={() => setMessage('')} />}
        {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      </div>

      {/* CONTENEDOR DE VISTAS */}
      <main className="view-container animate-fade-in">
        
        {/* VISTA 1: LISTA DE USUARIOS */}
        {currentView === 'list' && (
          <section className="panel">
            <div className="panel-header-flex">
              <div>
                {/* Ícono insertado correctamente en el h2 */}
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={24} color="var(--primary)" />
                  Usuarios del sistema
                </h2>
                <p>Gestiona y administra los accesos.</p>
              </div>
              <div className="search-card">
                <label htmlFor="search-input" style={{ display: 'none' }}>Buscar usuarios</label>
                <div style={{ position: 'relative' }}>
                  {/* Ícono de búsqueda posicionado dentro del input */}
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: '#64748b' }} />
                  <input
                    id="search-input"
                    type="search"
                    placeholder="Buscar por nombre o correo..."
                    value={search}
                    onChange={handleSearch}
                    style={{ paddingLeft: '38px' }} 
                  />
                </div>
              </div>
            </div>

            <TodoList 
              todos={users} 
              onDelete={setDeleteCandidate} 
              onEdit={goToForm} 
              loading={loading} 
            />
            
            <div className="pagination">
              <Button variant="secondary" onClick={() => handlePage(false)} disabled={page <= 1 || loading}>
                Anterior
              </Button>
              <span>Página {page} de {Math.max(1, Math.ceil(total / limit))}</span>
              <Button variant="secondary" onClick={() => handlePage(true)} disabled={page * limit >= total || loading}>
                Siguiente
              </Button>
            </div>
          </section>
        )}

        {/* VISTA 2: FORMULARIO */}
        {currentView === 'form' && (
          <section className="panel form-view-panel">
            <div className="section-header">
              {/* Ícono insertado correctamente en el h2 del formulario */}
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserPlus size={24} color="var(--primary)" />
                {editing ? 'Editar usuario' : 'Registrar nuevo usuario'}
              </h2>
              <p>{editing ? 'Ajusta los datos del usuario existente.' : 'Rellena y crea un usuario nuevo.'}</p>
            </div>
            
            <TodoForm 
              onAdd={handleAdd} 
              editing={editing} 
              onUpdate={handleUpdate} 
              onCancel={goToList} 
              disabled={loading} 
            />
          </section>
        )}
      </main>

      {/* MODAL REUTILIZABLE PARA ELIMINAR */}
      <Modal 
        isOpen={!!deleteCandidate} 
        title="Confirmar eliminación"
        onClose={() => setDeleteCandidate(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteCandidate(null)} disabled={loading}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} disabled={loading}>
              Sí, eliminar
            </Button>
          </>
        }
      >
        <p>
          ¿Estás seguro de que quieres eliminar a <strong>{deleteCandidate?.name}</strong>? 
          Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  )
}