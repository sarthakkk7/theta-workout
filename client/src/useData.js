import { useState, useEffect } from 'react'
import { api } from './api'

// Loads one collection and exposes save and remove. Components never call fetch directly.
export default function useData(name, onError) {
  const [items, setItems] = useState([])
  const load = () => api(`/${name}`).then(setItems).catch((e) => onError(e.message))
  useEffect(() => { load() }, [])
  const run = async (...args) => {
    try { await api(...args); await load(); onError(''); return true }
    catch (e) { onError(e.message); return false }
  }
  return {
    items,
    save: (data, id) => run(`/${name}${id ? `/${id}` : ''}`, id ? 'PUT' : 'POST', data),
    remove: (id) => run(`/${name}/${id}`, 'DELETE'),
  }
}
