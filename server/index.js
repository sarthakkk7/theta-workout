import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { auth, protect } from './auth.js'
import { garden, choosePlant } from './garden.js'
import { crud } from './crud.js'
import { Workout, Session, Exercise, Routine } from './models.js'

const { MONGODB_URI, JWT_SECRET, PORT = 5000, CLIENT_URL = 'http://localhost:5173' } = process.env
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET in server/.env')

const app = express()
app.use(cors({ origin: CLIENT_URL }), express.json())
app.use('/api/auth', auth)
app.post('/api/sessions', protect, choosePlant)
app.use('/api/garden', protect, garden)
for (const [path, Model] of Object.entries({ workouts: Workout, sessions: Session, exercises: Exercise, routines: Routine }))
  app.use(`/api/${path}`, protect, crud(Model))

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' })
  const bad = ['ValidationError', 'CastError'].includes(err.name) || err.status === 400
  if (!bad) console.error(err)
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : 'Server error' })
})

await mongoose.connect(MONGODB_URI)
app.listen(PORT, () => console.log(`API on port ${PORT}`))
