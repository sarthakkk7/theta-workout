const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token')
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json()
  if (res.status === 401 && token) { localStorage.removeItem('token'); location.reload() }
  if (!res.ok) throw new Error(data.error)
  return data
}
export const today = () => new Date().toLocaleDateString('en-CA')
