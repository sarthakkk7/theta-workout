import { Router } from 'express'
import { Session, Tree } from './models.js'

const PRICES = { oak: 10, pine: 20, cherry: 30, palm: 50 }
const MIN_MINUTES = 10 // shorter sessions earn nothing
const REWARD = 10 // coins per workout day

const uniqueDays = (sessions) => new Set(sessions.map((s) => s.date)).size

// Coins and growth are calculated on the server, so the browser cannot simply send its own balance.
async function state(user) {
  const sessions = await Session.find({ user, duration: { $gte: MIN_MINUTES } })
  const trees = await Tree.find({ user }).sort({ createdAt: 1 })
  const spent = trees.reduce((sum, t) => sum + PRICES[t.type], 0)
  return {
    coins: uniqueDays(sessions) * REWARD - spent,
    prices: PRICES,
    trees: trees.map((t) => ({ id: t.id, type: t.type, days: uniqueDays(sessions.filter((s) => s.createdAt > t.createdAt)) })),
  }
}

export const garden = Router()
garden.get('/', async (req, res) => res.json(await state(req.userId)))
garden.post('/', async (req, res) => {
  const type = String(req.body?.type)
  if (!Object.hasOwn(PRICES, type)) return res.status(400).json({ error: 'Unknown tree' })
  if ((await state(req.userId)).coins < PRICES[type]) return res.status(400).json({ error: 'Not enough coins' })
  await Tree.create({ user: req.userId, type })
  res.status(201).json(await state(req.userId))
})
