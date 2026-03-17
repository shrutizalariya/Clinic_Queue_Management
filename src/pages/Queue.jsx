import React, { useEffect, useState } from 'react'
import { getQueue, updateQueue } from '../services/RecepService.jsx'

export default function Queue() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [queueId, setQueueId] = useState('')
  const [queueStatus, setQueueStatus] = useState('in-progress')

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.queue ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadQueue = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getQueue()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch queue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQueue()
  }, [])

  const handleStatusChange = async (id, status) => {
    if (!id) return
    setError('')
    setMessage('')
    try {
      const res = await updateQueue(id, { status })
      setMessage(res?.message || 'Queue updated successfully.')
      await loadQueue()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update queue')
    }
  }

  const getAllowedNextStatuses = (currentStatus) => {
    const status = String(currentStatus || '').toLowerCase()
    if (status === 'waiting') return ['in-progress', 'skipped']
    if (status === 'in-progress') return ['done']
    return []
  }

  const handleManualUpdate = async () => {
    if (!queueId.trim()) {
      setError('Queue ID is required.')
      return
    }
    await handleStatusChange(queueId.trim(), queueStatus)
  }

  return (
    <div className="queue-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Patient Queue</h1>
        <button className="btn btn-secondary" onClick={loadQueue}>
          Refresh Queue
        </button>
      </div>

      {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}
      {message && <div className="badge badge-success mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{message}</div>}

      <div className="card mb-4">
        <h3>Update Status</h3>
        <div className="form-row mt-3" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: '1', minWidth: '200px' }}>
            <label>Queue ID</label>
            <input
              type="number"
              placeholder="Enter ID"
              value={queueId}
              onChange={(e) => setQueueId(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ flex: '1', minWidth: '200px' }}>
            <label>New Status</label>
            <select
              value={queueStatus}
              onChange={(e) => setQueueStatus(e.target.value)}
            >
              <option value="in-progress">In-Progress</option>
              <option value="done">Done</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={handleManualUpdate}>
              Update Status
            </button>
          </div>
        </div>
        <p className="text-muted small mt-2">
          Flow: Waiting → In-Progress/Skipped | In-Progress → Done
        </p>
      </div>

      <div className="card">
        <h3>Queue List</h3>
        {loading ? (
          <p>Loading queue...</p>
        ) : rows.length === 0 ? (
          <p className="text-muted">No data found.</p>
        ) : (
          <div className="table-container mt-3">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Token</th>
                  <th>Status</th>
                  <th>Patient Name</th>
                  <th>Phone</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const rowId = row.id || row._id
                  const statusClass = String(row?.status).toLowerCase() === 'done' ? 'badge-success' : 
                                    String(row?.status).toLowerCase() === 'in-progress' ? 'badge-warning' : 'badge-secondary';
                  return (
                    <tr key={rowId || index}>
                      <td>{String(row?.id ?? '-')}</td>
                      <td>{String(row?.tokenNumber ?? '-')}</td>
                      <td>
                        <span className={`badge ${statusClass}`}>
                          {String(row?.status ?? '-')}
                        </span>
                      </td>
                      <td>{String(row?.appointment?.patient?.name ?? '-')}</td>
                      <td>{String(row?.appointment?.patient?.phone ?? '-')}</td>
                      <td>
                        {(() => {
                          const options = getAllowedNextStatuses(row.status)
                          if (!options.length) {
                            return <span className="text-muted small">Finalized</span>
                          }
                          return (
                            <select
                              className="select-sm"
                              style={{ width: 'auto', padding: '0.25rem 0.5rem', height: 'auto' }}
                              defaultValue=""
                              onChange={(e) => handleStatusChange(rowId, e.target.value)}
                              disabled={!rowId}
                            >
                              <option value="" disabled>Update To</option>
                              {options.map((status) => (
                                <option key={status} value={status}>{status}</option>
                              ))}
                            </select>
                          )
                        })()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
