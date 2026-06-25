import { useState, useEffect } from 'react'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function TodoForm({ onAdd, editing, onUpdate, onCancel, disabled }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (editing) {
      setName(editing.name)
      setEmail(editing.email)
      setPassword('')
      setIsActive(editing.is_active)
    } else {
      setName('')
      setEmail('')
      setPassword('')
      setIsActive(true)
    }
    setErrors({})
  }, [editing])

  const validate = () => {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Ingresa el nombre completo'
    if (!email.trim()) nextErrors.email = 'Ingresa el correo electrónico'
    else if (!emailPattern.test(email.trim())) nextErrors.email = 'Formato de correo inválido'

    if (!editing && password.length < 6) {
      nextErrors.password = 'La contraseña debe tener al menos 6 caracteres'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    if (editing) {
      const payload = { name: name.trim(), email: email.trim(), is_active: isActive }
      if (password) payload.password = password
      onUpdate(editing.id, payload)
    } else {
      onAdd({ name: name.trim(), email: email.trim(), password })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <div>
        <label>Nombre completo</label>
        <input value={name} onChange={(e) => setName(e.target.value)} disabled={disabled} />
        {errors.name && <small className="field-error">{errors.name}</small>}
      </div>
      <div>
        <label>Correo electrónico</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={disabled}
        />
        {errors.email && <small className="field-error">{errors.email}</small>}
      </div>
      <div>
        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={editing ? 'Dejar vacío para no cambiar' : 'Contraseña'}
          required={!editing}
          disabled={disabled}
        />
        {errors.password && <small className="field-error">{errors.password}</small>}
        {!editing && <small className="hint-text">El nuevo usuario se creará activo por defecto.</small>}
      </div>
      {editing && (
        <div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              disabled={disabled}
            />
            Activo
          </label>
        </div>
      )}
      <div className="form-actions">
        <button type="submit" disabled={disabled}>
          {editing ? 'Actualizar usuario' : 'Agregar usuario'}
        </button>
        {editing && (
          <button type="button" onClick={onCancel} disabled={disabled}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
