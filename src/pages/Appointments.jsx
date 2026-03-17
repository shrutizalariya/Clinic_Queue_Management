import React, { useEffect, useMemo, useState } from 'react'
import { bookApp, getByID, getMyAppointments } from '../services/PatientService.jsx'

function Appointments() {
  const [myAppointments, setMyAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [bookForm, setBookForm] = useState({
    appointmentDate: '',
    timeSlot: ''
  })
  const [bookResult, setBookResult] = useState(null)
  const [appointmentId, setAppointmentId] = useState('')
  const [appointmentById, setAppointmentById] = useState(null)
  const [byIdMessage, setByIdMessage] = useState('')

  const formatApiError = (err, fallback) => {
    const data = err?.response?.data
    if (typeof data === 'string') return data
    if (Array.isArray(data?.message)) return data.message.join(', ')
    if (typeof data?.message === 'string') return data.message
    if (typeof data?.error === 'string') return data.error
    if (Array.isArray(data?.errors)) {
      return data.errors
        .map((item) => item?.message || item?.msg || JSON.stringify(item))
        .join(', ')
    }
    return err?.message || fallback
  }

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.appointments ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadMyAppointments = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getMyAppointments()
      setMyAppointments(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMyAppointments()
  }, [])

  const tableColumns = useMemo(() => {
    if (!myAppointments.length) return []
    return Object.keys(myAppointments[0])
  }, [myAppointments])

  const handleBook = async (e) => {
    e.preventDefault()
    setError('')

    const payload = {
      appointmentDate: bookForm.appointmentDate,
      timeSlot: bookForm.timeSlot
    }

    if (!payload.appointmentDate || !payload.timeSlot) {
      setError('appointmentDate and timeSlot are required.')
      return
    }

    try {
      const res = await bookApp(payload)
      setBookResult(res)
      setBookForm({ appointmentDate: '', timeSlot: '' })
      await loadMyAppointments()
    } catch (err) {
      setError(formatApiError(err, 'Failed to book appointment'))
    }
  }

  const handleGetById = async () => {
    if (!appointmentId.trim()) return
    setError('')
    setByIdMessage('')
    try {
      const res = await getByID(appointmentId.trim())
      const source = res?.data ?? res?.result ?? res
      if (!source || (typeof source === 'object' && Object.keys(source).length === 0)) {
        setAppointmentById(null)
        setByIdMessage('Data not available')
        return
      }
      setAppointmentById(res)
    } catch (err) {
      setAppointmentById(null)
      if (err?.response?.status === 404) {
        setByIdMessage('Data not available')
      } else {
        setError(formatApiError(err, 'Failed to fetch appointment by ID'))
      }
    }
  }

  return (
    <div className="appointments-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Medical Appointments</h1>
        <button className="btn btn-secondary" onClick={loadMyAppointments}>
          Refresh History
        </button>
      </div>

      {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}

      <div className="grid-2 mb-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3>📅 Book Appointment</h3>
          <form onSubmit={handleBook} className="mt-3">
            <div className="form-group">
              <label>Preferred Date</label>
              <input
                type="date"
                value={bookForm.appointmentDate}
                onChange={(e) =>
                  setBookForm((prev) => ({ ...prev, appointmentDate: e.target.value }))
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Time Slot</label>
              <input
                type="text"
                placeholder="e.g., 10:00-10:15"
                value={bookForm.timeSlot}
                onChange={(e) =>
                  setBookForm((prev) => ({ ...prev, timeSlot: e.target.value }))
                }
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full" style={{ width: '100%' }}>
              Confirm Booking
            </button>
          </form>
          {bookResult && (
            <div className="badge badge-success mt-3" style={{ display: 'block', textAlign: 'center' }}>
              Appointment booked successfully!
            </div>
          )}
        </div>

        <div className="card">
          <h3>🔍 Find Appointment</h3>
          <p className="text-muted small">Enter your Appointment ID to see specific details.</p>
          <div className="form-row mt-3" style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <input
                placeholder="Appointment ID"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
              />
            </div>
            <div style={{ paddingTop: '0.2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={handleGetById}>
                Search
              </button>
            </div>
          </div>
          {appointmentById && (
             <div className="mt-3" style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.75rem', overflowX: 'auto' }}>
               <pre className="small" style={{ color: '#fff' }}>{JSON.stringify(appointmentById, null, 2)}</pre>
             </div>
          )}
          {byIdMessage && <p className="badge badge-error small mt-3" style={{ display: 'block' }}>{byIdMessage}</p>}
        </div>
      </div>

      <div className="card">
        <h3>📋 Appointment History</h3>
        {loading ? (
          <p>Loading your medical records...</p>
        ) : myAppointments.length === 0 ? (
          <p className="text-muted">No appointments found in your history.</p>
        ) : (
          <div className="table-container mt-3">
            <table>
              <thead>
                <tr>
                  {tableColumns.map((col) => (
                    <th key={col}>{col.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myAppointments.map((row, index) => (
                  <tr key={row.id || row._id || index}>
                    {tableColumns.map((col) => (
                      <td key={`${index}-${col}`}>
                        {typeof row[col] === 'object' && row[col] !== null
                          ? 'View JSON'
                          : String(row[col] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Appointments
