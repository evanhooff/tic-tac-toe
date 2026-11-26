export type PlayerMark = 'X' | 'O'

type MarkProps = {
  value: PlayerMark
}

export default function Mark({ value }: MarkProps) {
  return <span aria-hidden="true">{value === 'X' ? '×' : '○'}</span>
}
