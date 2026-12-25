import { useState } from 'react'
import Garden from './Garden'
import { Dumbbell, Trophy, Flame, Clock, Layers, Weight, LogOut, Pencil, Trash2, Plus } from 'lucide-react'
import Banner from './Banner'
import useData from './useData'
import Timers from './Timers'
import { today } from './api'

const CATS = ['Push', 'Pull', 'Legs', 'Core', 'Cardio']
const LIBRARY = [['Bench Press', 'Push'], ['Overhead Press', 'Push'], ['Deadlift', 'Pull'], ['Barbell Row', 'Pull'], ['Lat Pulldown', 'Pull'], ['Squat', 'Legs'], ['Leg Press', 'Legs'], ['Plank', 'Core'], ['Running', 'Cardio']].map(([name, category]) => ({ name, category }))
const blank = () => ({ date: today(), exercise: '', category: 'Push', sets: '', reps: '', weight: '' })
const volume = (w) => w.sets * w.reps * w.weight
const OLD = 'gwt.workouts.v1'

export default function Dashboard() {
  const [error, setError] = useState('')
  const workouts = useData('workouts', setError)
  const sessions = useData('sessions', setError)
  const custom = useData('exercises', setError)
  const routines = useData('routines', setError)
  const [form, setForm] = useState(blank)
  const [editId, setEditId] = useState(null)
  const [filter, setFilter] = useState('All')
  const [imported, setImported] = useState(!!localStorage.getItem('imported'))

  const all = [...LIBRARY, ...custom.items]
  const list = workouts.items
  const total = list.reduce((s, w) => s + volume(w), 0)
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    const key = d.toLocaleDateString('en-CA')
    return { key, day: d.toLocaleDateString('en-IN', { weekday: 'short' }), sets: list.filter((w) => w.date === key).reduce((n, w) => n + w.sets, 0) }
  })
  const records = {}
  list.forEach((w) => { records[w.exercise] = Math.max(records[w.exercise] || 0, w.weight) })

  const change = (key) => (e) => {
    const value = e.target.value
    const found = key === 'exercise' && all.find((x) => x.name === value)
    setForm({ ...form, [key]: value, ...(found && { category: found.category }) })
  }
  const reset = () => { setForm(blank()); setEditId(null) }
  const submit = async (e) => { e.preventDefault(); if (await workouts.save(form, editId)) reset() }
  const addRoutine = () => {
    const name = prompt('Routine name, e.g. Push')
    const names = name && prompt('Exercises, separated by commas')
    if (names) routines.save({ name, exercises: names.split(',').map((s) => s.trim()).filter(Boolean) })
  }
  const importOld = async () => {
    const old = JSON.parse(localStorage.getItem(OLD))
    for (const { date, exercise, category, sets, reps, weight } of old)
      if (!(await workouts.save({ date, exercise, category, sets, reps, weight }))) return
    localStorage.setItem('imported', '1'); setImported(true)
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-black uppercase tracking-wide"><Dumbbell className="text-green-400" />Theta Workout</h1>
        <button className="ghost" onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('start'); location.reload() }}><LogOut size={16} />Log out</button>
      </header>
      <Banner title="Train hard. Track everything." text="Every set counts. Log it and watch yourself get stronger." />
      {error && <p className="card text-red-400">{error}</p>}
      {!imported && localStorage.getItem(OLD) && <button className="ghost" onClick={importOld}>Import workouts saved in this browser</button>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[[Flame, 'Workouts completed', sessions.items.length], [Clock, 'Total minutes', sessions.items.reduce((s, x) => s + x.duration, 0)], [Layers, 'Sets', list.reduce((s, w) => s + w.sets, 0)], [Weight, 'Volume (kg)', total.toLocaleString()]].map(([Icon, label, value]) => (
          <div key={label} className="card hover:-translate-y-1 hover:border-green-500/50">
            <Icon className="mb-3 text-green-400" />
            <p className="text-3xl font-black">{value}</p>
            <p className="text-xs uppercase tracking-wider text-neutral-400">{label}</p>
          </div>
        ))}
      </div>

      <Timers onFinish={sessions.save} />

      <div className="card flex flex-wrap items-center gap-2">
        <span className="text-sm text-neutral-400">Routines</span>
        {routines.items.map((r) => (
          <details key={r._id} className="ghost">
            <summary>{r.name}</summary>
            {r.exercises.map((n) => <button key={n} className="ghost m-1" onClick={() => setForm({ ...form, exercise: n, category: all.find((x) => x.name === n)?.category || form.category })}>{n}</button>)}
            <button className="m-1 text-red-400" onClick={() => routines.remove(r._id)}>Delete</button>
          </details>
        ))}
        <button className="ghost" onClick={addRoutine}>+ New</button>
      </div>

      <form onSubmit={submit} className="card grid grid-cols-2 gap-2 md:grid-cols-3">
        <input className="field" list="library" placeholder="Search or type exercise" required value={form.exercise} onChange={change('exercise')} />
        <datalist id="library">{all.map((x, i) => <option key={i} value={x.name}>{x.category}</option>)}</datalist>
        <select className="field" value={form.category} onChange={change('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="field" type="date" required value={form.date} onChange={change('date')} />
        {['sets', 'reps', 'weight'].map((k) => <input key={k} className="field" type="number" required min={k === 'weight' ? 0 : 1} step={k === 'weight' ? 0.5 : 1} placeholder={k === 'weight' ? 'weight (kg)' : k} value={form[k]} onChange={change(k)} />)}
        <button className="btn"><Plus size={16} />{editId ? 'Save changes' : 'Add workout'}</button>
        {editId && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
        {form.exercise && !all.some((x) => x.name === form.exercise) && <button type="button" className="ghost" onClick={() => custom.save({ name: form.exercise, category: form.category })}>Save to library</button>}
      </form>

      <div className="card">
        <p className="title"><Flame size={18} />Last 7 days · {days.filter((d) => d.sets).length} active</p>
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d) => (
            <div key={d.key} className={`rounded-xl py-3 ${d.sets ? 'bg-green-500 text-black' : 'bg-neutral-800 text-neutral-500'}`}>
              <p className="text-xs">{d.day}</p>
              <p className="text-lg font-black">{d.sets || '–'}</p>
              <p className="text-[10px]">sets</p>
            </div>
          ))}
        </div>
      </div>

      <Garden refresh={sessions.items} />

      <div className="card">
        <p className="title"><Trophy size={18} />Personal records (heaviest weight)</p>
        {Object.entries(records).map(([n, kg]) => <span key={n} className="mr-2 mb-2 inline-block rounded-full bg-neutral-800 px-3 py-1 text-sm">{n}: <b className="text-green-400">{kg} kg</b></span>)}
      </div>

      <select className="field" value={filter} onChange={(e) => setFilter(e.target.value)}>{['All', ...CATS].map((c) => <option key={c}>{c}</option>)}</select>
      {list.filter((w) => filter === 'All' || w.category === filter).map((w) => (
        <div key={w._id} className="card flex items-center justify-between gap-2">
          <div className="flex items-center gap-3"><span className="rounded-xl bg-green-500/10 p-3 text-green-400"><Dumbbell /></span><div><p className="font-bold">{w.exercise}</p><p className="text-sm text-neutral-400">{w.date} · {w.category} · {w.sets} × {w.reps} @ {w.weight} kg</p></div></div>
          <div className="flex gap-2">
            <button className="ghost" onClick={() => { setEditId(w._id); setForm(w); scrollTo({ top: 400, behavior: 'smooth' }) }} aria-label="Edit"><Pencil size={16} /></button>
            <button className="ghost" onClick={() => workouts.remove(w._id)} aria-label="Delete"><Trash2 size={16} /></button>
          </div>
        </div>
      ))}
    </main>
  )
}
