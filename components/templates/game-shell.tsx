import Link from 'next/link'
import type { ReactNode } from 'react'
import GameNavbar from '@/components/templates/game-navbar'

type GameShellProps = {
  children: ReactNode
}

export default function GameShell({ children }: GameShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background px-6 md:px-12 xl:px-20">
      <header className="flex h-22 items-center justify-between border-b border-border max-md:h-18">
        <Link className="inline-flex items-center gap-2.5 font-serif text-lg font-bold tracking-tight text-[#2d3931] no-underline focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" href="/" aria-label="Little Wins home">
          <span className="grid size-7 grid-cols-2 place-items-center rounded-lg bg-sage-light font-sans text-sm"><span className="text-[#557760]">×</span><span className="text-xs text-[#cb9862]">○</span></span>
          <span>little wins<span className="text-gold">.</span></span>
        </Link>
        <div className="flex items-center gap-6 max-md:gap-3.5">
          <GameNavbar />
          <div className="flex items-center gap-2 text-xs tracking-[.02em] text-[#777c74] max-sm:hidden"><span className="size-2 rounded-full bg-[#86a285] shadow-[0_0_0_3px_#e9eee6]" /> A little friendly competition</div>
        </div>
      </header>

      {children}

      <footer className="flex h-13 items-center justify-between border-t border-border text-xs font-semibold tracking-[.14em] text-light-copy max-md:text-xs max-md:tracking-[.09em]">
        <span>GOOD GAMES, GOOD MOODS.</span>
        <span>MADE FOR THE MOMENT <b className="ml-1 text-xs text-[#8da087]">✳</b></span>
      </footer>
    </div>
  )
}
