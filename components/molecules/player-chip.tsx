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
    <div className={`flex min-w-0 flex-1 items-center gap-2 rounded-[9px] border border-transparent px-2 py-[9px] ${isActive ? 'border-[#e4eadf] bg-sage-soft' : ''}`}>
      <span className={`grid size-[31px] flex-none place-items-center rounded-[9px] text-sm font-semibold ${avatarTone === 'player' ? 'bg-[#e8eee5] text-[#58715c]' : 'bg-[#f4ebdf] text-[#b68a59]'}`} aria-hidden="true">
        {avatar}
      </span>
      <span className="flex min-w-0 flex-col gap-[3px]">
        <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#485048]">{name}</strong>
        <small className="text-[8px] tracking-[.09em] text-[#92958d]">{detail}</small>
      </span>
      {turnLabel !== undefined && (
        <span className="ml-auto whitespace-nowrap text-[7px] tracking-[.08em] text-[#789077] max-[380px]:hidden">{turnLabel}</span>
      )}
    </div>
  )
}
