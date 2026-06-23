import { useState, useEffect } from 'react'
import TodoForm from './components/Todoform'
import TodoList from './components/Todolist'
import './App.css'

export default function App() {
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('http://localhost:4000/todos')
      const data = await res.json()
      setItems(data)
    }

    fetchData()
  }, [])

  const handleAdd = async (todo) => {
    const res = await fetch('http://localhost:4000/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todo),
    })
    const newTodo = await res.json()
    setItems((prev) => [...prev, newTodo])
  }

  const handleDelete = async (id) => {
    await fetch(`http://localhost:4000/todos/${id}`, { method: 'DELETE' })
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleEdit = (todo) => {
    setEditing(todo)
  }

  const handleUpdate = async (id, updatedTodo) => {
    const res = await fetch(`http://localhost:4000/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedTodo),
    })
    const data = await res.json()
    setItems((prev) => prev.map((item) => (item.id === id ? data : item)))
    setEditing(null)
  }

  const handleCancel = () => {
    setEditing(null)
  }

  return (
    <div className="App">
      <h1>Todo CRUD</h1>
      <TodoForm onAdd={handleAdd} editing={editing} onUpdate={handleUpdate} onCancel={handleCancel} />
      <TodoList todos={items} onDelete={handleDelete} onEdit={handleEdit} />
    </div>
  )
}