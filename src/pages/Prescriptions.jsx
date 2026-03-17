import React, { useEffect, useMemo, useState } from 'react'
import { getMyPrescriptions, postprescriptionByID } from '../services/doctorService.jsx'
import { useAuth } from '../context/AuthProvider.jsx'

export default function Prescriptions() {
  const { isDoctor } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [prescriptionText, setPrescriptionText] = useState(
    JSON.stringify(
      {
        medicines: [
          {
            name: 'Paracetamol',
            dosage: '500mg',
            duration: '5 days'
          }
        ],
        notes: 'After food'
      },
      null,
      2
    )
  )

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.prescriptions ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadPrescriptions = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getMyPrescriptions()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch prescriptions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isDoctor) {
      loadPrescriptions()
    }
  }, [isDoctor])

  const columns = useMemo(() => {
    if (!rows.length) return []
    return Object.keys(rows[0])
  }, [rows])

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

  const getPrescriptionErrorMessage = (err) => {
    const status = err?.response?.status
    const raw = formatApiError(err, 'Failed to post prescription')
    const text = String(raw).toLowerCase()

    if (
      status === 409 ||
      text.includes('already') ||
      text.includes('exists') ||
      text.includes('duplicate') ||
      text.includes('one prescription')
    ) {
      return 'Prescription already added for this appointment.'
    }

    if (
      status === 404 ||
      text.includes('invalid appointment') ||
      text.includes('appointment not found') ||
      text.includes('not found')
    ) {
      return 'Invalid appointment ID.'
    }

    return raw
  }

  const handlePostPrescription = async (id) => {
    if (!id) return
    setError('')
    setActionMessage('')
    try {
      const payload = JSON.parse(prescriptionText)
      if (!Array.isArray(payload?.medicines) || payload.medicines.length === 0) {
        setError('medicines must be a non-empty array.')
        return
      }
      const res = await postprescriptionByID(id, payload)
      setActionMessage(res?.message || 'Prescription posted successfully.')
      if (!isDoctor) {
        await loadPrescriptions()
      }
      setAppointmentId('')
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid prescription JSON format.')
        return
      }
      setError(getPrescriptionErrorMessage(err))
    }
  }

  return (
    <div className="prescriptions-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Medical Prescriptions</h1>
        <button className="btn btn-secondary" onClick={loadPrescriptions} disabled={isDoctor}>
          Refresh History
        </button>
      </div>

      {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}
      {actionMessage && <div className="badge badge-success mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{actionMessage}</div>}

      {isDoctor && (
        <div className="card mb-4">
          <h3>✍️ Issue Prescription</h3>
          <p className="text-muted small">Enter the Appointment ID and medication details in valid JSON format.</p>
          <div className="form-group mt-3">
            <label>Appointment ID</label>
            <input
              type="text"
              placeholder="e.g., 101"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Medication Details (JSON)</label>
            <textarea
              rows="8"
              style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
              value={prescriptionText}
              onChange={(e) => setPrescriptionText(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handlePostPrescription(appointmentId.trim())}
            disabled={!appointmentId.trim()}
          >
            Issue Prescription
          </button>
        </div>
      )}

      {!isDoctor && (
        <div className="card">
          <h3>📜 Prescription Records</h3>
          {loading ? (
            <p>Loading records...</p>
          ) : rows.length === 0 ? (
            <p className="text-muted">No prescriptions found in your record.</p>
          ) : (
            <div className="table-container mt-3">
              <table>
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const rowId = row.id || row._id
                    return (
                      <tr key={rowId || index}>
                        {columns.map((col) => (
                          <td key={`${index}-${col}`}>
                            {typeof row[col] === 'object' && row[col] !== null
                              ? 'View Details'
                              : String(row[col] ?? '-')}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
