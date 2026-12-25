import { useState, useEffect } from 'react'
import { api } from './api'

const ICONS = { sprout: '🌿', sunflower: '🌻', pine: '🌲', cherry: '🌸', palm: '🌴' }

export default function Garden({ refresh }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { api('/garden').then(setData).catch((e) => setError(e.message)) }, [refresh])

  const pick = async (type) => {
    setBusy(true)
    try { setData(await api('/garden', 'POST', { type })); setError('') }
    catch (e) { setError(e.message) }
    setBusy(false)
  }
  if (!data) return <div className="card">{error || 'Loading garden…'}</div>

  return (
    <div className="card">
      <p className="title justify-between">My Forest · {data.forest.length} plants <span className="text-amber-400">🪙 {data.coins}</span></p>
      <p className="mb-3 text-xs text-neutral-400">One plant per workout day. 10+ minutes earns 1 coin, 30+ minutes earns 2.</p>
      <div className="grid min-h-32 grid-cols-5 content-end gap-2 rounded-xl border-b-8 border-green-800 bg-gradient-to-b from-sky-950 to-green-950 p-4 text-center sm:grid-cols-10">
        {data.forest.length === 0 && <p className="col-span-full text-sm text-neutral-300">Finish a workout to plant your first one.</p>}
        {data.forest.map((d) => <span key={d.date} title={d.date} className="text-4xl">{ICONS[d.plant]}</span>)}
      </div>
      <p className="mb-2 mt-4 font-bold">Plant shop</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(data.prices).map(([type, price]) => {
          const owned = data.owned.includes(type)
          return (
            <button key={type} className={`ghost capitalize disabled:opacity-40 ${data.selected === type ? 'border-green-400 bg-green-500/10' : ''}`} disabled={busy || (!owned && data.coins < price)} onClick={() => pick(type)}>
              {ICONS[type]} {type} · {data.selected === type ? 'Selected' : owned ? 'Use' : `${price} coins`}
            </button>
          )
        })}
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  )
}
