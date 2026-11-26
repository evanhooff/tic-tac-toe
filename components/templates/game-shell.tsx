import Link from 'next/link'
import type { ReactNode } from 'react'
import GameNavbar from '@/components/templates/game-navbar'

type GameShellProps = {
  children: ReactNode
}

export default function GameShell({ children }: GameShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background px-6 md:px-12 xl:px-20">
      <header className="flex h-22 items-center justify-between border-b border-stone-200 max-md:h-18">
        <Link className="inline-flex items-center gap-2.5 font-serif text-lg font-bold tracking-tight text-stone-800 no-underline focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3" href="/" aria-label="Little Wins home">
          <span className="grid size-7 grid-cols-2 place-items-center rounded-lg bg-emerald-50 font-sans text-sm"><span className="text-emerald-700">×</span><span className="text-xs text-amber-600">○</span></span>
          <span>little wins<span className="text-amber-600">.</span></span>
        </Link>
        <div className="flex items-center gap-6 max-md:gap-3.5">
          <GameNavbar />
          <div className="flex items-center gap-2 text-xs tracking-[.02em] text-stone-500 max-sm:hidden"><span className="size-2 rounded-full bg-emerald-400 ring-2 ring-emerald-50" /> A little friendly competition</div>
        </div>
      </header>

      {children}

      <footer className="flex h-13 items-center justify-between border-t border-stone-200 text-xs font-semibold tracking-[.14em] text-stone-400 max-md:text-xs max-md:tracking-[.09em]">
        <span>GOOD GAMES, GOOD MOODS.</span>
        <span>MADE FOR THE MOMENT <b className="ml-1 text-xs text-emerald-400">✳</b></span>
      </footer>
    </div>
  )
}
