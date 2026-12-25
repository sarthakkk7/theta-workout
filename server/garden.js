import { Router } from 'express'
import { Session, Garden } from './models.js'

const PRICES = { sprout: 0, sunflower: 10, pine: 20, cherry: 30, palm: 50 }
const reward = (minutes) => (minutes >= 30 ? 2 : minutes >= 10 ? 1 : 0)

const load = async (user) => (await Garden.findOne({ user })) || new Garden({ user })

// One plant per workout day. Coins and unlocks are calculated on the server.
async function state(user) {
  const g = await load(user)
  const days = {}
  for (const s of await Session.find({ user }).sort({ createdAt: 1 })) {
    const coins = reward(s.duration)
    if (!coins) continue
    days[s.date] ??= { date: s.date, plant: s.plant, coins }
    days[s.date].coins = Math.max(days[s.date].coins, coins)
  }
  const forest = Object.values(days)
  const spent = g.owned.reduce((sum, p) => sum + PRICES[p], 0)
  return { coins: forest.reduce((sum, d) => sum + d.coins, 0) - spent, forest, owned: ['sprout', ...g.owned], selected: g.selected, prices: PRICES }
}

// Stamps each new session with the plant the user has selected
export async function choosePlant(req, res, next) {
  req.body = { ...req.body, plant: (await load(req.userId)).selected }
  next()
}

export const garden = Router()
garden.get('/', async (req, res) => res.json(await state(req.userId)))
garden.post('/', async (req, res) => {
  const type = String(req.body?.type)
  if (!Object.hasOwn(PRICES, type)) return res.status(400).json({ error: 'Unknown plant' })
  const { owned, coins } = await state(req.userId)
  const g = await load(req.userId)
  if (!owned.includes(type)) {
    if (coins < PRICES[type]) return res.status(400).json({ error: 'Not enough coins' })
    g.owned.push(type)
  }
  g.selected = type
  await g.save()
  res.json(await state(req.userId))
})
