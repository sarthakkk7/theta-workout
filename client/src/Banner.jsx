import { Dumbbell } from 'lucide-react'

// Put your own gym photo at client/public/hero.jpg and it appears behind the text.
export default function Banner({ title, text }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-green-500/30 bg-green-950 p-8">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/hero.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
      <Dumbbell className="absolute -bottom-8 -right-6 h-48 w-48 -rotate-12 text-green-400/25" />
      <div className="relative max-w-md">
        <h2 className="text-3xl font-black uppercase leading-tight md:text-4xl">{title}</h2>
        <p className="mt-3 text-neutral-300">{text}</p>
      </div>
    </section>
  )
}
