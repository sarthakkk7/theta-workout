import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from './models.js'

const reply = (res, u) => res.json({ name: u.name, token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }) })
export const auth = Router()

auth.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {}
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ error: 'Password needs 8+ characters' })
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email' })
  reply(res, await User.create({ name, email, password: await bcrypt.hash(password, 10) }))
})

auth.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  const u = await User.findOne({ email: String(email).toLowerCase() })
  if (!u || !(await bcrypt.compare(String(password), u.password))) return res.status(401).json({ error: 'Wrong email or password' })
  reply(res, u)
})

// Middleware: every protected request must carry a valid token
export function protect(req, res, next) {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET).id
    next()
  } catch {
    res.status(401).json({ error: 'Please log in' })
  }
}
