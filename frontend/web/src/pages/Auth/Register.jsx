import React, { useState } from 'react'
import API from '../../services/api'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')   // 👈 NEW
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    try {
      await API.post('/auth/register', { name, email, password, role }) // 👈 send role
      navigate('/login')
    } catch (error){
      setErr(error.response?.data || error.message)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-md">
      <h2 className="text-2xl font-bold mb-4">Register</h2>

      {err && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</div>}

      <form onSubmit={submit} className="space-y-3">

        <input 
          value={name}
          onChange={e=>setName(e.target.value)}
          placeholder="Name"
          className="w-full p-2 border rounded bg-white"
        />

        <input 
          value={email}
          onChange={e=>setEmail(e.target.value)}
          placeholder="Email"
          className="w-full p-2 border rounded bg-white"
          required
        />

        <input 
          value={password}
          onChange={e=>setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          className="w-full p-2 border rounded bg-white"
          required
        />

        {/* Role Dropdown */}
        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option> {/* optional */}
        </select>

        <button className="w-full py-2 bg-green-600 text-white rounded">
          Register
        </button>
      </form>
    </div>
  )
}
