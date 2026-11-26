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
        value === 'X' ? 'text-[#6d886f]' : 'text-[#c89660]',
        className,
      )}
      aria-hidden="true"
    >
      {value === 'X' ? '×' : '○'}
    </span>
  )
}
