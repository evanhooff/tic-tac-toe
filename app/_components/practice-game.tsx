'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, RotateCcw, Trophy } from 'lucide-react'
import { useGame } from '@/hooks/useGame'
import type { PlayerMark } from '@/components/atoms/mark'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'
import PlayersRow from '@/components/organisms/players-row'
import LoginForm from './login-form'
import Scoreboard, { mapScoreToScoreboardProps } from '@/components/molecules/scoreboard'
import { chooseOpponentMove, createEmptyBoard, getGameResult } from '@/lib/tic-tac-toe'

function createEmptyScore() {
  return { player: 0, opponent: 0, draws: 0 }
}

export default function PracticeGame() {
    const {
      createFriendGame,
    } = useGame("")
  const [name, setName] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [playerMark, setPlayerMark] = useState<PlayerMark>('X')
  const [board, setBoard] = useState<Cell[]>(createEmptyBoard)
  const [score, setScore] = useState(createEmptyScore)
  const [round, setRound] = useState(1)
  const [roundResult, setRoundResult] = useState<string | null>(null)
  const opponentMark: PlayerMark = playerMark === 'X' ? 'O' : 'X'
  const result = useMemo(() => getGameResult(board), [board])
  const moveCount = board.filter(Boolean).length
  const opponentTurn = moveCount % 2 === (opponentMark === 'X' ? 0 : 1)

  const [gameIsLoading, setGameIsLoading] = useState(false)

  async function startFriendGame() {
    setGameIsLoading(true)
    try {
      await createFriendGame(name)
    } finally {
      setGameIsLoading(false)
    }
  }

  useEffect(() => {
    if (!playerName || result || moveCount === 9 || !opponentTurn) return
    const timer = window.setTimeout(() => {
      const move = chooseOpponentMove(board, opponentMark, playerMark)
      if (move === null) return
      setBoard((current) =>
        current[move]
          ? current
          : current.map((cell, index) => index === move ? opponentMark : cell),
      )
    }, 550)
    return () => window.clearTimeout(timer)
  }, [board, moveCount, opponentMark, opponentTurn, playerMark, playerName, result])

  useEffect(() => {
    if (!result || roundResult) return
    if (result === 'draw') {
      setScore((current) => ({ ...current, draws: current.draws + 1 }))
      setRoundResult('A lovely stalemate.')
    } else if (result === playerMark) {
      setScore((current) => ({ ...current, player: current.player + 1 }))
      setRoundResult('You got this one!')
    } else {
      setScore((current) => ({ ...current, opponent: current.opponent + 1 }))
      setRoundResult('The opponent takes this round.')
    }
  }, [result, playerMark, roundResult])

  function startGame() {
    const cleanName = name.trim()
    if (!cleanName) return
    setPlayerName(cleanName)
    setPlayerMark(Math.random() < 0.5 ? 'X' : 'O')
    resetRound()
  }

  function resetRound() {
    setBoard(createEmptyBoard())
    setRoundResult(null)
  }

  function nextRound() {
    resetRound()
    setRound((current) => current + 1)
  }

  function changePlayer() {
    setPlayerName('')
    setName('')
    resetRound()
    setScore(createEmptyScore())
    setRound(1)
  }

  const opponentThinking = Boolean(playerName && !result && !roundResult && opponentTurn)

  return (
    <section className="min-h-128 w-full max-w-md flex-none overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-xl max-md:mx-auto max-md:min-h-0" aria-label="Tic tac toe game">
      {!playerName ? (
        <LoginForm name={name} setName={setName} startGame={startGame} startFriendGame={startFriendGame} isLoading={gameIsLoading} />
      ) : (
        <div className="px-8 pb-4 pt-7 max-md:px-6 max-md:pb-4 max-md:pt-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-6">
          <div className="mb-5 flex items-center justify-between">
            <div><span className="text-xs font-bold tracking-[.17em] text-emerald-700">ROUND {String(round).padStart(2, '0')}</span><h2 className="mt-2 mb-0 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">{roundResult ? 'That was fun.' : opponentThinking ? 'Opponent is thinking…' : 'Your move.'}</h2></div>
            <button className="grid size-9 cursor-pointer place-items-center rounded-lg border border-stone-200 bg-transparent text-stone-500 hover:bg-stone-100 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3" onClick={nextRound} aria-label="Restart round"><RotateCcw className="size-4" /></button>
          </div>
          <PlayersRow
            firstPlayer={{
              avatar: playerName.charAt(0).toUpperCase(),
              avatarTone: 'player',
              name: playerName,
              detail: `${playerMark} · YOU`,
              isActive: !opponentThinking && !roundResult,
              turnLabel: !opponentThinking && !roundResult ? 'YOUR TURN' : '',
            }}
            secondPlayer={{
              avatar: '✳',
              avatarTone: 'opponent',
              name: 'Computer',
              detail: `${opponentMark} · BOT`,
              isActive: opponentThinking,
              turnLabel: opponentThinking ? 'THINKING' : '',
            }}
          />
          <TicTacToeBoard
            board={board}
            setBoard={setBoard}
            playerMark={playerMark}
            status={result ? 'finished' : 'playing'}
            winner={result === 'X' || result === 'O' ? result : null}
            disabled={Boolean(result || opponentThinking || roundResult)}
          />
          {roundResult ? <div className="my-1 flex min-h-10 items-center gap-2 text-xs text-emerald-700" role="status"><Trophy className="size-4" /> {roundResult}<button className="ml-auto inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent text-xs font-semibold text-emerald-700-dark focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3" onClick={nextRound}>Play again <ArrowRight className="size-3.5" /></button></div> : <p className="my-3 mb-2.5 h-3 text-center text-xs text-stone-500">{opponentThinking ? 'Thinking up a good move…' : 'Choose any open square to make your move.'}</p>}
          <Scoreboard {...mapScoreToScoreboardProps(score, playerName, 'Computer')} />
          <button className="mx-auto mt-1 block cursor-pointer border-0 bg-transparent px-2 py-1 text-xs text-stone-500 hover:text-emerald-700-dark focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3" onClick={changePlayer}>Change player</button>
        </div>
      )}
    </section>
  )
}
