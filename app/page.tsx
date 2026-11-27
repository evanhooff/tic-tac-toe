import { Sparkles } from 'lucide-react'
import PracticeGame from './_components/practice-game'
import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'

export default function Page() {
  return (
    <GameShell>
      <GameLayout id="home">
        <div className="max-w-md pb-0.5 md:flex-1 max-md:max-w-none">
          <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-emerald-700 max-md:mb-3.5"><Sparkles className="size-4" /> YOUR DAILY BRAIN BREAK</p>
          <h1 className="m-0 font-serif text-4xl leading-tight tracking-tighter text-stone-800 md:text-5xl xl:text-6xl">A little game.<br /><span className="italic text-emerald-500">A lovely win.</span></h1>
          <p className="my-6 mb-10 max-w-sm text-sm leading-[1.75] text-stone-500 max-md:my-4 max-md:mb-0 max-md:text-sm">Three in a row is all it takes. Take a breath, make a move, and see where the game goes.</p>
          <div className="flex max-w-sm items-start gap-3.5 rounded-xl bg-stone-100 p-4 px-5 max-md:hidden">
            <div className="grid size-8 flex-none place-items-center rounded-lg bg-emerald-100 text-lg text-emerald-600">✳</div>
            <div><strong className="mb-1 mt-0.5 block font-sans text-xs font-semibold text-stone-700">Made for a quick reset</strong><p className="m-0 text-xs text-stone-500">One round or ten. This little corner is yours.</p></div>
          </div>
          <div className="mt-14 flex items-center gap-3 text-xs tracking-[.15em] text-stone-400 max-md:hidden"><span className="font-serif text-base italic tracking-normal text-emerald-700">01</span><div className="h-px w-9 bg-stone-200" /><span>PLAY AT YOUR OWN PACE</span></div>
        </div>

        <PracticeGame />
      </GameLayout>
    </GameShell>
  )
}
