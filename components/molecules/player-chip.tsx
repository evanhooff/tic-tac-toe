import type { ReactNode } from 'react'

export type PlayerChipProps = {
  avatar: ReactNode
  avatarTone: 'player' | 'opponent'
  name: string
  detail: string
  isActive?: boolean
  turnLabel?: string
}

export default function PlayerChip({
  avatar,
  avatarTone,
  name,
  detail,
  isActive = false,
  turnLabel,
}: PlayerChipProps) {
  return (
    <div className={`player-chip${isActive ? ' is-turn' : ''}`}>
      <span className={`avatar ${avatarTone}-avatar`} aria-hidden="true">
        {avatar}
      </span>
      <span className="player-details">
        <strong>{name}</strong>
        <small>{detail}</small>
      </span>
      {turnLabel !== undefined && (
        <span className="turn-indicator">{turnLabel}</span>
      )}
    </div>
  )
}
