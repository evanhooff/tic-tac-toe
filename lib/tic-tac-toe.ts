import type { PlayerMark } from '@/components/atoms/mark'

type Board = (PlayerMark | null)[]

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

export function isWinningCell(board: Board, index: number) {
  const mark = board[index]
  if (!mark) return false

  return winningLines.some(
    (line) =>
      line.includes(index) &&
      line.every((cellIndex) => board[cellIndex] === mark),
  )
}
