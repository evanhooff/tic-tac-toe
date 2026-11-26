import PlayerChip from '@/components/molecules/player-chip'
import type { PlayerChipProps } from '@/components/molecules/player-chip'
import { cn } from '@/lib/utils'

type PlayersRowProps = {
  firstPlayer: PlayerChipProps
  secondPlayer: PlayerChipProps
  separator?: string
  className?: string
}

export default function PlayersRow({
  firstPlayer,
  secondPlayer,
  separator = 'VS',
  className,
}: PlayersRowProps) {
  return (
    <div className={cn('mb-[17px] flex items-center gap-2', className)}>
      <PlayerChip {...firstPlayer} />
      <span className="font-serif text-[11px] italic text-[#b0b0a6]">{separator}</span>
      <PlayerChip {...secondPlayer} />
    </div>
  )
}
