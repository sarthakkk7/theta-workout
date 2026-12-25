import mongoose from 'mongoose'
const { Schema, model } = mongoose
const user = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }
const text = { type: String, required: true, trim: true, maxlength: 60 }
const num = (min) => ({ type: Number, required: true, min, max: 10000 })
const date = { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }
const category = { type: String, enum: ['Push', 'Pull', 'Legs', 'Core', 'Cardio'], required: true }

export const User = model('User', new Schema({ name: text, email: { ...text, unique: true, lowercase: true, maxlength: 100 }, password: { type: String, required: true } }))
export const Workout = model('Workout', new Schema({ user, date, exercise: text, category, sets: num(1), reps: num(1), weight: num(0) }, { timestamps: true }))
export const Session = model('Session', new Schema({ user, date, duration: num(0), plant: { type: String, default: 'sprout' } }, { timestamps: true }))
export const Exercise = model('Exercise', new Schema({ user, name: text, category }))
export const Garden = model('Garden', new Schema({ user: { ...user, unique: true }, owned: [String], selected: { type: String, default: 'sprout' } }))
export const Routine = model('Routine', new Schema({ user, name: text, exercises: [String] }))
