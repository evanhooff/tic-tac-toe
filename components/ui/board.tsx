'use client'

import type { Dispatch, SetStateAction } from 'react'
import Mark from './mark'

export type PlayerMark = 'X' | 'O'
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
        <button
          key={index}
          className={`board-cell ${cell === 'X' ? 'cell-x' : cell === 'O' ? 'cell-o' : ''}`}
          onClick={() => play(index)}
          disabled={Boolean(cell || disabled || !playerTurn)}
          aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${cell ? `, ${cell}` : ', empty'}`}
        >
          {cell && <Mark value={cell} />}
        </button>
      ))}
    </div>
  )
}