type MarkProps = {
  value: 'X' | 'O'
}

export default function Mark({ value }: MarkProps) {
  return <span aria-hidden="true">{value === 'X' ? '×' : '○'}</span>
}
