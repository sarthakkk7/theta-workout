import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { api } from './api'
import { Dumbbell } from 'lucide-react'
import Banner from './Banner'
import Dashboard from './Dashboard'
import './index.css'

function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem('token'))
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  if (logged) return <Dashboard />

  const submit = async (e) => {
    e.preventDefault()
    try {
      const data = await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', Object.fromEntries(new FormData(e.target)))
      localStorage.setItem('token', data.token)
      setLogged(true)
    } catch (err) { setError(err.message) }
  }
  return (
    <main className="mx-auto grid min-h-screen max-w-4xl content-center items-center gap-6 p-4 md:grid-cols-2">
    <Banner title="Stronger every session." text="Your workouts, records and progress in one place." />
    <form onSubmit={submit} className="card flex flex-col gap-3 p-6">
      <h1 className="flex items-center gap-2 text-2xl font-black uppercase"><Dumbbell className="text-green-400" />Theta Workout</h1>
      {isNew && <input name="name" placeholder="Name" required className="field" />}
      <input name="email" type="email" placeholder="Email" required className="field" />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" required className="field" />
      <p className="text-sm text-red-400">{error}</p>
      <button className="btn">{isNew ? 'Register' : 'Log in'}</button>
      <button type="button" className="ghost" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'Create account'}</button>
    </form>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
