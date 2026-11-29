import type { PlayerMark } from '@/components/atoms/mark'

export type TicTacToeCell = PlayerMark | null
export type GameResult = PlayerMark | 'draw' | null

type Board = TicTacToeCell[]

const winningLines: number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

export function createEmptyBoard(): Board {
  return Array(9).fill(null)
}

export function getGameResult(board: Board): GameResult {
  for (const [a, b, c] of winningLines) {
    const mark = board[a]
    if (mark && mark === board[b] && mark === board[c]) return mark
  }
  return board.every(Boolean) ? 'draw' : null
}

export function isWinningCell(board: Board, index: number) {
  const mark = board[index]
  if (!mark) return false

  return winningLines.some(
    (line) =>
      line.includes(index) &&
      line.every((cellIndex) => board[cellIndex] === mark),
  )
}

export function chooseOpponentMove(
  board: Board,
  opponent: PlayerMark,
  player: PlayerMark,
): number | null {
  const available = board.flatMap((cell, index) => cell ? [] : [index])
  if (!available.length) return null

  function findWinningMove(mark: PlayerMark) {
    return available.find((index) => {
      const next = [...board]
      next[index] = mark
      return getGameResult(next) === mark
    })
  }

  const immediateWin = findWinningMove(opponent)
  if (immediateWin !== undefined) return immediateWin

  const block = findWinningMove(player)
  if (block !== undefined) return block
  if (!board[4]) return 4

  const corners = available.filter((index) => [0, 2, 6, 8].includes(index))
  const choices = corners.length ? corners : available
  return choices[Math.floor(Math.random() * choices.length)]
}
