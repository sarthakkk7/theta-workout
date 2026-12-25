import { useState, useEffect } from 'react'
import { Timer, Coffee } from 'lucide-react'
import { today } from './api'

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function Timers({ onFinish }) {
  const [start, setStart] = useState(Number(localStorage.getItem('start')) || 0)
  const [now, setNow] = useState(Date.now())
  const [rest, setRest] = useState(90)
  const [running, setRunning] = useState(false)
  const [end, setEnd] = useState(0)

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [])
  const left = running ? Math.max(0, Math.ceil((end - now) / 1000)) : rest
  useEffect(() => { if (running && left === 0) { setRunning(false); setRest(90) } }, [running, left])

  const toggleSession = async () => {
    if (!start) { const t = Date.now(); localStorage.setItem('start', t); return setStart(t) }
    if (await onFinish({ date: today(), duration: Math.round((Date.now() - start) / 60000) })) { localStorage.removeItem('start'); setStart(0) }
  }
  const toggleRest = () => { if (running) setRest(left); else setEnd(Date.now() + rest * 1000); setRunning(!running) }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="card flex items-center justify-between">
        <span className="title mb-0"><Timer size={20} />Session {clock(start ? Math.max(0, Math.floor((now - start) / 1000)) : 0)}</span>
        <button className="btn" onClick={toggleSession}>{start ? 'Finish' : 'Start'}</button>
      </div>
      <div className="card flex items-center justify-between gap-2">
        <span className="title mb-0"><Coffee size={20} />Rest {clock(left)}</span>
        <button className="btn" onClick={toggleRest}>{running ? 'Pause' : 'Start'}</button>
        <button className="ghost" onClick={() => { setRunning(false); setRest(90) }}>Reset</button>
      </div>
    </div>
  )
}
