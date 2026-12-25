import { Router } from 'express'

// One set of CRUD routes, reused per model. Every query is limited to the logged-in user.
export function crud(Model) {
  const r = Router()
  const own = (req) => ({ _id: req.params.id, user: req.userId })
  r.get('/', async (req, res) => res.json(await Model.find({ user: req.userId }).sort({ date: -1, _id: -1 })))
  r.post('/', async (req, res) => res.status(201).json(await Model.create({ ...req.body, user: req.userId })))
  r.put('/:id', async (req, res) => {
    const doc = await Model.findOne(own(req))
    if (!doc) return res.status(404).json({ error: 'Not found' })
    doc.set({ ...req.body, user: req.userId })
    res.json(await doc.save())
  })
  r.delete('/:id', async (req, res) => {
    const doc = await Model.findOneAndDelete(own(req))
    res.status(doc ? 200 : 404).json(doc ? { ok: true } : { error: 'Not found' })
  })
  return r
}
