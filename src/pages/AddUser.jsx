import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { insertUsers } from '../services/tableService'

export default function AddUser() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor',
    phone: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
        phone: formData.phone.trim()
      }

      const res = await insertUsers(payload)
      setSuccess(res?.message || 'User created successfully.')
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'doctor',
        phone: ''
      })
      setTimeout(() => navigate('/user'), 1500)
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Request failed. Please check input values.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="add-user-page container">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1>Add System User</h1>
          <p className="text-muted">Create a new account with specific system permissions.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}
          {success && <div className="badge badge-success mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{success}</div>}

          <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Initial Password</label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Mobile Number</label>
              <input
                name="phone"
                type="tel"
                placeholder="+1 234 567 890"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>System Role</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="doctor">Medical Doctor</option>
              <option value="patient">Registered Patient</option>
              <option value="receptionist">Clinic Receptionist</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register User'}
          </button>
        </form>
      </div>
    </div>
  );
}
