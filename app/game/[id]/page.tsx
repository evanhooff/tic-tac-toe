'use client'

import { useParams } from 'next/navigation'
import FriendGame from './_components/friend-game'
import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'
import LeaderBoard from './_components/leaderboard'

export default function GamePage() {
  const { id } = useParams<{ id: string }>()

  return (
    <GameShell>
      <GameLayout
        leftSlot={<LeaderBoard />}
        rightSlot={<FriendGame gameId={id} />}
      />
    </GameShell>
  )
}