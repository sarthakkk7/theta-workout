import { useState, useEffect } from 'react'
import { api } from './api'

const ICONS = { oak: '🌳', pine: '🌲', cherry: '🌸', palm: '🌴' }
const look = (t) => (t.days >= 3 ? ICONS[t.type] : t.days >= 1 ? '🌿' : '🌱')

export default function Garden({ refresh }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { api('/garden').then(setData).catch((e) => setError(e.message)) }, [refresh])

  const plant = async (type) => {
    setBusy(true)
    try { setData(await api('/garden', 'POST', { type })); setError('') }
    catch (e) { setError(e.message) }
    setBusy(false)
  }
  if (!data) return <div className="card">{error || 'Loading garden…'}</div>

  return (
    <div className="card">
      <p className="title justify-between">Workout Garden <span className="text-amber-400">🪙 {data.coins}</span></p>
      <p className="mb-3 text-xs text-neutral-400">Earn 10 coins for each day with a session of 10+ minutes. A tree is fully grown after 3 more workout days.</p>
      <div className="flex min-h-32 flex-wrap items-end gap-4 rounded-xl border-b-8 border-green-800 bg-gradient-to-b from-sky-950 to-green-950 p-4">
        {data.trees.length === 0 && <p className="text-sm text-neutral-300">Your garden is empty. Plant your first tree.</p>}
        {data.trees.map((t) => <span key={t.id} title={`${t.type}: ${t.days} workout days`} className={t.days >= 3 ? 'text-6xl' : 'text-4xl'}>{look(t)}</span>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {Object.entries(data.prices).map(([type, price]) => (
          <button key={type} className="ghost capitalize disabled:opacity-40" disabled={busy || data.coins < price} onClick={() => plant(type)}>{ICONS[type]} {type} · {price}</button>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  )
}
