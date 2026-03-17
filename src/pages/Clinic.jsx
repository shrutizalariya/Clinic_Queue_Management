
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClinic } from '../services/tableService.jsx'

function Clinic() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])

  const getClinicdata = async () => {
    const data = await getClinic()
    console.log(data)

    const source = data?.data ?? data?.result ?? data?.clinics ?? data
    const list = Array.isArray(source)
      ? source
      : source && typeof source === 'object'
      ? [source]
      : []

    setRows(Array.isArray(list) ? list : [])
  }

  useEffect(() => {
    getClinicdata()
  }, [])

  return (
    <div className="clinic-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Clinic Administration</h1>
        <button className="btn btn-secondary" onClick={getClinicdata}>
          Refresh Data
        </button>
      </div>

      <div className="card">
        <h3>Clinic Information</h3>
        {rows.length === 0 ? (
          <p className="text-muted">No clinic data found.</p>
        ) : (
          <div className="table-container mt-3">
            <table>
              <thead>
                <tr>
                  {Object.keys(rows[0]).map((key) => (
                    <th key={key}>{key.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id || row._id || index}>
                    {Object.keys(rows[0]).map((key) => (
                      <td key={`${index}-${key}`}>
                        {typeof row[key] === 'object' && row[key] !== null
                          ? 'JSON Data'
                          : String(row[key] ?? '-')}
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

export default Clinic
