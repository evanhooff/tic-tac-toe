import { cn } from '@/lib/utils'

export type PlayerMark = 'X' | 'O'

type MarkProps = {
  value: PlayerMark
  className?: string
}

export default function Mark({ value, className }: MarkProps) {
  return (
    <span
      className={cn(
        'inline-grid place-items-center font-sans font-normal leading-none',
        value === 'X' ? 'text-emerald-700' : 'text-amber-600',
        className,
      )}
      aria-hidden="true"
    >
      {value === 'X' ? '×' : '○'}
    </span>
  )
}
