'use client'

import type { Dispatch, SetStateAction } from 'react'
import BoardCell from '@/components/molecules/board-cell'
import type { PlayerMark } from '@/components/atoms/mark'

export type Cell = PlayerMark | null

type BoardProps = {
  board: Cell[]
  setBoard: Dispatch<SetStateAction<Cell[]>>
  playerMark: PlayerMark
  disabled: boolean
}

export default function Board({ board, setBoard, playerMark, disabled }: BoardProps) {
  const moveCount = board.filter(Boolean).length
  const playerTurn = moveCount % 2 === (playerMark === 'X' ? 0 : 1)

  function play(index: number) {
    if (board[index] || disabled || !playerTurn) return
    setBoard((current) => current[index]
      ? current
      : current.map((cell, cellIndex) => cellIndex === index ? playerMark : cell))
  }

  return (
    <div className="board" role="group" aria-label="Tic tac toe board">
      {board.map((cell, index) => (
        <BoardCell
          key={index}
          value={cell}
          row={Math.floor(index / 3) + 1}
          column={(index % 3) + 1}
          disabled={disabled || !playerTurn}
          onPlay={() => play(index)}
        />
      ))}
    </div>
  )
}