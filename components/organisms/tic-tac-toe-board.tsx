'use client'

import type { Dispatch, SetStateAction } from 'react'
import BoardCell from '@/components/molecules/board-cell'
import type { PlayerMark } from '@/components/atoms/mark'
import type { GameStatus } from '@/hooks/useGame'
import { isWinningCell, type TicTacToeCell } from '@/lib/tic-tac-toe'
import { cn } from '@/lib/utils'

export type Cell = TicTacToeCell

type BoardProps = {
  board: Cell[]
  playerMark: PlayerMark
  disabled: boolean
  status?: GameStatus
  winner?: PlayerMark | null
  optimisticMove?: { index: number; mark: PlayerMark } | null
  turn?: PlayerMark
  setBoard?: Dispatch<SetStateAction<Cell[]>>
  onPlay?: (index: number) => void
  className?: string
  cellClassName?: string
  markClassName?: string
}

export default function Board({
  board,
  playerMark,
  disabled,
  status = 'playing',
  winner = null,
  optimisticMove,
  turn,
  setBoard,
  onPlay,
  className,
  cellClassName,
  markClassName,
}: BoardProps) {
  const moveCount = board.filter(Boolean).length
  const playerTurn = turn
    ? turn === playerMark
    : moveCount % 2 === (playerMark === 'X' ? 0 : 1)
  const winningMark = status === 'finished' ? winner : null

  function play(index: number) {
    if (board[index] || disabled || !playerTurn) return

    if (onPlay) {
      onPlay(index)
      return
    }

    setBoard?.((current) =>
      current[index]
        ? current
        : current.map((cell, cellIndex) => cellIndex === index ? playerMark : cell),
    )
  }

  return (
    <div className={cn('grid aspect-square w-full grid-cols-3 grid-rows-3 gap-2 p-px', className)} role="group" aria-label="Tic tac toe board">
      {board.map((cell, index) => (
        <BoardCell
          key={index}
          value={cell ?? (optimisticMove?.index === index ? optimisticMove.mark : null)}
          row={Math.floor(index / 3) + 1}
          column={(index % 3) + 1}
          disabled={disabled || !playerTurn || Boolean(optimisticMove)}
          variant={
            winningMark && cell === winningMark && isWinningCell(board, index)
              ? 'winning'
              : 'default'
          }
          onPlay={() => play(index)}
          className={cellClassName}
          markClassName={markClassName}
        />
      ))}
    </div>
  )
}