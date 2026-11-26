import PlayerChip from '@/components/molecules/player-chip'
import type { PlayerChipProps } from '@/components/molecules/player-chip'

type PlayersRowProps = {
  firstPlayer: PlayerChipProps
  secondPlayer: PlayerChipProps
  separator?: string
}

export default function PlayersRow({
  firstPlayer,
  secondPlayer,
  separator = 'VS',
}: PlayersRowProps) {
  return (
    <div className="players-row">
      <PlayerChip {...firstPlayer} />
      <span className="versus">{separator}</span>
      <PlayerChip {...secondPlayer} />
    </div>
  )
}
