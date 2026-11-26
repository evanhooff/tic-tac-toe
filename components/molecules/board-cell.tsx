import Mark, { type PlayerMark } from '@/components/atoms/mark'

type BoardCellProps = {
  value: PlayerMark | null
  row: number
  column: number
  disabled: boolean
  onPlay: () => void
}

export default function BoardCell({ value, row, column, disabled, onPlay }: BoardCellProps) {
  return (
    <button
      className={`board-cell ${value === 'X' ? 'cell-x' : value === 'O' ? 'cell-o' : ''}`}
      onClick={onPlay}
      disabled={Boolean(value || disabled)}
      aria-label={`Row ${row}, column ${column}${value ? `, ${value}` : ', empty'}`}
    >
      {value && <Mark value={value} />}
    </button>
  )
}
