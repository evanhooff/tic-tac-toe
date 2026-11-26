import { useState } from 'react'
import type { PlayerMark } from '@/components/atoms/mark'
import type { Cell } from './tic-tac-toe-board'
import TicTacToeBoard from './tic-tac-toe-board'

function InteractiveBoard() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const moveCount = board.filter(Boolean).length
  const playerMark: PlayerMark = moveCount % 2 === 0 ? 'X' : 'O'

  return (
    <div style={{ width: 360 }}>
      <p>Current turn: {playerMark}</p>
      <TicTacToeBoard
        board={board}
        playerMark={playerMark}
        disabled={moveCount === 9}
        onPlay={(index) => {
          setBoard((current) =>
            current[index]
              ? current
              : current.map((cell, cellIndex) =>
                  cellIndex === index ? playerMark : cell,
                ),
          )
        }}
      />
      <button type="button" onClick={() => setBoard(Array(9).fill(null))}>
        Reset board
      </button>
    </div>
  )
}

const meta = {
  title: 'Organisms/TicTacToeBoard',
  component: TicTacToeBoard,
  parameters: {
    layout: 'centered',
  },
  args: {
    onPlay: () => {},
    playerMark: 'X',
    disabled: false,
    board: Array(9).fill(null),
  },
}

export default meta

export const Interactive = {
  render: () => <InteractiveBoard />,
}

export const Empty = {
  args: {
    board: Array(9).fill(null),
  },
}

export const XToMove = {
  args: {
    board: ['X', null, 'O', null, null, null, null, null, null],
    playerMark: 'X',
  },
}

export const OToMove = {
  args: {
    board: ['X', 'O', 'X', null, null, null, null, null, null],
    playerMark: 'O',
  },
}

export const WinningLine = {
  args: {
    board: ['X', 'X', 'X', 'O', 'O', null, null, null, null],
    disabled: true,
  },
}

export const Draw = {
  args: {
    board: ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'],
    disabled: true,
  },
}

export const Disabled = {
  args: {
    board: Array(9).fill(null),
    disabled: true,
  },
}
