'use client'

import { useParams } from 'next/navigation'
import FriendGame from './_components/friend-game'
import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'

export default function GamePage() {
  const { id } = useParams<{ id: string }>()

  return (
    <GameShell>
      <GameLayout>
        <section className="max-w-md pb-0.5 md:flex-1 max-md:max-w-none">
          <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-emerald-700 max-md:mb-3.5">A LITTLE FRIENDLY GAME</p>
          <h1 className="m-0 font-serif text-4xl leading-tight tracking-tighter text-stone-800 md:text-5xl xl:text-6xl">Make your <span className="italic text-emerald-500">move.</span></h1>
          <p className="my-6 mb-10 max-w-sm text-sm leading-[1.75] text-stone-500 max-md:my-4 max-md:mb-0 max-md:text-sm">
            Share the link and take turns filling the grid. First to get three in a row wins.
          </p>
        </section>
        <FriendGame gameId={id} />
      </GameLayout>
    </GameShell>
  )
}