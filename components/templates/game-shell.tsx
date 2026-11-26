import Link from 'next/link'
import type { ReactNode } from 'react'
import GameNavbar from '@/components/templates/game-navbar'

type GameShellProps = {
  children: ReactNode
}

export default function GameShell({ children }: GameShellProps) {
  return (
    <div className="game-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Little Wins home">
          <span className="brand-mark"><span>×</span><span>○</span></span>
          <span>little wins<span className="brand-period">.</span></span>
        </Link>
        <div className="topbar-actions">
          <GameNavbar />
          <div className="topbar-note"><span className="online-dot" /> A little friendly competition</div>
        </div>
      </header>

      {children}

      <footer className="page-footer">
        <span>GOOD GAMES, GOOD MOODS.</span>
        <span>MADE FOR THE MOMENT <b>✳</b></span>
      </footer>
    </div>
  )
}
