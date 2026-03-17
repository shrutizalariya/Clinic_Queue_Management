import React from 'react'
import { getUsers } from '../services/tableService'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function user() {
     const [rows, setRows] = useState([])
     const getUserdata = async () => {
     const data = await getUsers()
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
     getUserdata()
   }, [])
 
   return (
    <div className="user-page container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>User Management</h1>
        <Link to="/user/AddUser" className="btn btn-primary">
          + Add New User
        </Link>
      </div>

      <div className="card">
        <p className="text-muted">Manage all system users, including doctors, receptionists, and patients. You can add new users or update existing ones from here.</p>
      </div>
 
       {rows.length === 0 ? (
         <p className="text-muted">No system users found.</p>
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
   )
}
