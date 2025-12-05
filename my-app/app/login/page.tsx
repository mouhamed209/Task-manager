'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '../../lib/api'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const { token } = await authApi.login({ username: username.trim(), password: password.trim() })
      document.cookie = `token=${token}; path=/`
      const me = await authApi.me(token)
      document.cookie = `role=${me.role}; path=/`
      router.replace(`/${me.role.toLowerCase()}`)
    } catch (err) {
      const msg = (err as Error)?.message === '401' ? 'Invalid credentials' : 'Login failed'
      setError(msg)
    }
  }
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12, width: 320 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600 }}>Login</h1>
        {error && <div style={{ color: '#b91c1c' }}>{error}</div>}
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Username" style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px' }} />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px' }} />
        <button type="submit" style={{ background: '#111827', color: '#fff', borderRadius: 8, padding: '10px 12px' }}>Login</button>
      </form>
    </div>
  )
}
