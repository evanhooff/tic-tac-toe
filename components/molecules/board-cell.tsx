import Mark, { type PlayerMark } from '@/components/atoms/mark'
import { cn } from '@/lib/utils'

type BoardCellProps = {
  value: PlayerMark | null
  row: number
  column: number
  disabled: boolean
  onPlay: () => void
  className?: string
  markClassName?: string
}

export default function BoardCell({
  value,
  row,
  column,
  disabled,
  onPlay,
  className,
  markClassName,
}: BoardCellProps) {
  return (
    <button
      className={cn(
        'grid min-h-0 min-w-0 cursor-pointer place-items-center rounded-xl border border-[#ecebe4] bg-[#fbfaf6] text-olive transition-[background,border-color,transform] duration-200 hover:not-disabled:-translate-y-px hover:not-disabled:border-[#d8e0d4] hover:not-disabled:bg-[#f1f3ed] focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3 disabled:cursor-default',
        className,
      )}
      onClick={onPlay}
      disabled={Boolean(value || disabled)}
      aria-label={`Row ${row}, column ${column}${value ? `, ${value}` : ', empty'}`}
    >
      {value && (
        <Mark
          value={value}
          className={cn(
            value === 'X' ? 'text-[clamp(46px,6vw,66px)]' : 'text-[clamp(40px,5.5vw,59px)]',
            markClassName,
          )}
        />
      )}
    </button>
  )
}
