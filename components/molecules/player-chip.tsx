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
    <div className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-transparent px-2 py-2 ${isActive ? 'border-emerald-300 bg-emerald-50' : ''}`}>
      <span className={`grid size-8 flex-none place-items-center rounded-lg text-sm font-semibold ${avatarTone === 'player' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`} aria-hidden="true">
        {avatar}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-tiny text-stone-700">{name}</strong>
        <small className="text-tiny tracking-[.09em] text-stone-500">{detail}</small>
      </span>
      {turnLabel !== undefined && (
        <span className="ml-auto whitespace-nowrap text-tiny tracking-[.08em] text-emerald-600 max-sm:hidden">{turnLabel}</span>
      )}
    </div>
  )
}
