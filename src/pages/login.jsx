import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../services/authService.jsx'
import { useAuth } from '../context/AuthProvider.jsx'
import './login.css'


export default function Login() {
const [data, setData] = useState({email:"", password:""})
const [error, setError] = useState(null)
const navigate=useNavigate();
const { loginAuth } = useAuth();
const handlesubmit= async(e)=>{
  e.preventDefault()
  const res=await login(data);
  if(res.error){
    setError(res.error)
  }else{
    const decoded = JSON.parse(atob(res.token.split('.')[1]));
    loginAuth(decoded);
    navigate('/')
  }
 
//   if (data.email === 'admin@example.com' && data.password === 'password') {
//     navigate('/dashboard')
//   } else {
//     setError('Invalid email or password')
//   }
}

  return (
    <div className="login-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%', padding: '3rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Clinic Queue</h1>
          <p className="text-muted">Sign in to access your medical dashboard</p>
        </div>

        {error && <div className="badge badge-error mb-4" style={{ display: 'block', padding: '0.75rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handlesubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="you@example.com"
              required
              onChange={(e) => setData({ ...data, email: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              required
              onChange={(e) => setData({ ...data, password: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>
            Sign In to Portal
          </button>
        </form>
      </div>
    </div>
  );
}
