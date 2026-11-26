import Link from 'next/link'
import type { ReactNode } from 'react'
import GameNavbar from '@/components/templates/game-navbar'

type GameShellProps = {
  children: ReactNode
}

export default function GameShell({ children }: GameShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background px-[7.1%] max-[850px]:px-[5%] max-[680px]:px-[22px] max-[380px]:px-4">
      <header className="flex h-[88px] items-center justify-between border-b border-border max-[680px]:h-[70px]">
        <Link className="inline-flex items-center gap-[10px] font-serif text-[18px] font-bold tracking-[-.5px] text-[#2d3931] no-underline focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" href="/" aria-label="Little Wins home">
          <span className="grid size-[27px] grid-cols-2 place-items-center rounded-[9px] bg-sage-light font-sans text-[13px]"><span className="text-[#557760]">×</span><span className="text-[12px] text-[#cb9862]">○</span></span>
          <span>little wins<span className="text-gold">.</span></span>
        </Link>
        <div className="flex items-center gap-[25px] max-[680px]:gap-[14px]">
          <GameNavbar />
          <div className="flex items-center gap-[9px] text-xs tracking-[.02em] text-[#777c74] max-[680px]:text-[10px] max-[380px]:hidden"><span className="size-[7px] rounded-full bg-[#86a285] shadow-[0_0_0_3px_#e9eee6]" /> A little friendly competition</div>
        </div>
      </header>

      {children}

      <footer className="flex h-[52px] items-center justify-between border-t border-border text-[8px] font-semibold tracking-[.14em] text-light-copy max-[680px]:text-[7px] max-[680px]:tracking-[.09em]">
        <span>GOOD GAMES, GOOD MOODS.</span>
        <span>MADE FOR THE MOMENT <b className="ml-[5px] text-xs text-[#8da087]">✳</b></span>
      </footer>
    </div>
  )
}
