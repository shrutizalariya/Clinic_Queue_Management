import React, { useEffect, useMemo, useState } from 'react'
import { getalldoctor } from '../services/doctorService.jsx'

export default function Doctor() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.queue ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadDoctorQueue = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getalldoctor()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch doctor queue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDoctorQueue()
  }, [])

  const columns = useMemo(() => {
    if (!rows.length) return []
    return Object.keys(rows[0])
  }, [rows])

  return (
    <div className="doctor-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Doctor's Patient Queue</h1>
        <button className="btn btn-secondary" onClick={loadDoctorQueue}>
          Refresh Queue
        </button>
      </div>

      {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}

      <div className="card">
        <h3>📅 Today's Patient Load</h3>
        {loading ? (
          <p>Loading patient queue...</p>
        ) : rows.length === 0 ? (
          <p className="text-muted">No patient data found for today's clinic.</p>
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
                {rows.map((row, index) => (
                  <tr key={row.id || row._id || index}>
                    {columns.map((col) => (
                      <td key={`${index}-${col}`}>
                        {typeof row[col] === 'object' && row[col] !== null
                          ? 'Details'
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
