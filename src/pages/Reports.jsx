import React, { useEffect, useMemo, useState } from 'react'
import { getReports, postReportByID } from '../services/doctorService.jsx'
import { useAuth } from '../context/AuthProvider.jsx'

function Reports() {
  const { isDoctor } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [reportText, setReportText] = useState(
    JSON.stringify(
      {
        summary: 'Patient is stable',
        notes: 'Continue prescribed medicines'
      },
      null,
      2
    )
  )

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.reports ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadReports = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getReports()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isDoctor) {
      loadReports()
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

  const getReportErrorMessage = (err) => {
    const status = err?.response?.status
    const raw = formatApiError(err, 'Failed to post report')
    const text = String(raw).toLowerCase()

    if (
      status === 409 ||
      text.includes('already') ||
      text.includes('exists') ||
      text.includes('duplicate') ||
      text.includes('one report')
    ) {
      return 'Report already added for this appointment.'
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

  const handlePostReport = async (id) => {
    if (!id) return
    setError('')
    setActionMessage('')
    try {
      const payload = JSON.parse(reportText)
      const res = await postReportByID(id, payload)
      setActionMessage(res?.message || 'Report posted successfully.')
      if (!isDoctor) {
        await loadReports()
      }
      setAppointmentId('')
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid report JSON format.')
        return
      }
      setError(getReportErrorMessage(err))
    }
  }

  return (
    <div className="reports-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Patient Reports</h1>
        <button className="btn btn-secondary" onClick={loadReports} disabled={isDoctor}>
          Refresh History
        </button>
      </div>

      {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}
      {actionMessage && <div className="badge badge-success mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{actionMessage}</div>}

      {isDoctor && (
        <div className="card mb-4">
          <h3>✍️ Generate Report</h3>
          <p className="text-muted small">Prepare a medical report for a patient by referencing their Appointment ID.</p>
          <div className="form-group mt-3">
            <label>Appointment ID</label>
            <input
              type="text"
              placeholder="e.g., 202"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Report Details (JSON)</label>
            <textarea
              rows="6"
              style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handlePostReport(appointmentId.trim())}
            disabled={!appointmentId.trim()}
          >
            Submit Report
          </button>
        </div>
      )}

      {!isDoctor && (
        <div className="card">
          <h3>📜 Historical Reports</h3>
          {loading ? (
            <p>Loading medical reports...</p>
          ) : rows.length === 0 ? (
            <p className="text-muted">No medical reports found.</p>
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
                              ? 'View Report'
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

export default Reports
