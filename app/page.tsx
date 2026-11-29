import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'
import WelcomeMessage from './_components/welcome-message'
import GameContainer from './_components/game-container'

export default function Page() {
  return (
    <GameShell>
      <GameLayout
        id="home"
        leftSlot={<WelcomeMessage />}
        rightSlot={<GameContainer />}
      />
    </GameShell>
  )
}
