import Mark, { type PlayerMark } from '@/components/atoms/mark'
import { cn } from '@/lib/utils'

type BoardCellProps = {
  value: PlayerMark | null
  row: number
  column: number
  disabled: boolean
  variant?: 'default' | 'winning'
  onPlay: () => void
  className?: string
  markClassName?: string
}

export default function BoardCell({
  value,
  row,
  column,
  disabled,
  variant = 'default',
  onPlay,
  className,
  markClassName,
}: BoardCellProps) {
  return (
    <button
      className={cn(
        'grid min-h-0 min-w-0 cursor-pointer place-items-center rounded-xl border border-stone-200 bg-stone-50 text-emerald-600 transition-[background,border-color,transform] duration-200 hover:not-disabled:-translate-y-px hover:not-disabled:border-emerald-300 hover:not-disabled:bg-stone-100 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3 disabled:cursor-default',
        variant === 'winning' && 'border-emerald-500 bg-emerald-100 ring-2 ring-emerald-400',
        className,
      )}
      onClick={onPlay}
      disabled={Boolean(value || disabled)}
      aria-label={`Row ${row}, column ${column}${value ? `, ${value}` : ', empty'}${variant === 'winning' ? ', winning cell' : ''}`}
      data-testid={`cell-${(row - 1) * 3 + column - 1}`}
    >
      {value && (
        <Mark
          value={value}
          className={cn(
            value === 'X' ? 'text-5xl md:text-6xl' : 'text-4xl md:text-5xl',
            markClassName,
          )}
        />
      )}
    </button>
  )
}
