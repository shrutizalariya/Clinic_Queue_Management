import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthProvider.jsx';
import { getalldoctor } from '../services/doctorService.jsx';

function Dashboard() {
  const { user, isDoctor } = useAuth();
  const [queue, setQueue] = useState([])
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
      setQueue(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch queue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isDoctor) {
      loadDoctorQueue()
    }
  }, [isDoctor])

  return (
    <div className="dashboard-page container">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1>Dashboard <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: '400' }}>({user?.userId ?? 'Guest'})</span></h1>
        {isDoctor && (
          <button type="button" className="btn btn-secondary" onClick={loadDoctorQueue}>
            Refresh Queue
          </button>
        )}
      </div>

      {isDoctor ? (
        <div className="card">
          <h3>📅 Queue For Today</h3>
          
          {error && <div className="badge badge-error mb-3" style={{ display: 'block', borderRadius: '0.75rem', padding: '0.75rem' }}>{error}</div>}

          {loading ? (
            <p>Loading queue...</p>
          ) : queue.length === 0 ? (
            <p className="text-muted">No queue data available for today.</p>
          ) : (
            <div className="table-container mt-3">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Token</th>
                    <th>Status</th>
                    <th>Patient Name</th>
                    <th>Patient ID</th>
                    <th>Appointment ID</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((item, index) => {
                    const statusClass = String(item?.status).toLowerCase() === 'done' ? 'badge-success' : 
                                      String(item?.status).toLowerCase() === 'waiting' ? 'badge-warning' : 'badge-primary';
                    return (
                      <tr key={item.id || item._id || index}>
                        <td>{String(item?.id ?? '-')}</td>
                        <td>{String(item?.tokenNumber ?? '-')}</td>
                        <td>
                          <span className={`badge ${statusClass}`}>
                            {String(item?.status ?? '-')}
                          </span>
                        </td>
                        <td>{String(item?.patientName ?? '-')}</td>
                        <td>{String(item?.patientId ?? '-')}</td>
                        <td>{String(item?.appointmentId ?? '-')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Welcome back, {user?.userId ?? 'Guest'}!</h2>
          <p className="text-muted">Explore the menu on the left to manage your medical services and appointments.</p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
