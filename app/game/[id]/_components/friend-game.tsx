'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/atoms/button'
import type { PlayerMark } from '@/components/atoms/mark'
import WeatherIndicator from '@/components/atoms/weather-indicator'
import Scoreboard from '@/components/molecules/scoreboard'
import PlayersRow from '@/components/organisms/players-row'
import TicTacToeBoard from '@/components/organisms/tic-tac-toe-board'
import { useGame } from '@/hooks/useGame'
import { useMatches } from '@/hooks/useMatches'
import JoinForm from './join-form'
import StatusBar from '@/components/atoms/status-bar'
import GameStatus from '@/components/organisms/game-status'

type FriendGameProps = {
  gameId: string
}

export default function FriendGame({ gameId }: FriendGameProps) {
  const router = useRouter()
  const {
    game,
    userId,
    error,
    status,
    join: joinGame,
    play: playGame,
    requestRematch: requestRematchGame,
    acceptRematch: acceptRematchGame,
    forfeitMatch: forfeitMatchGame,
    closeGame: closeGameSession,
  } = useGame(gameId)
  const [name, setName] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [msg, setMsg] = useState<string | undefined>(undefined)
  const [moveError, setMoveError] = useState<string | undefined>(undefined)
  const [isJoining, setIsJoining] = useState(false)
  const [isForfeiting, setIsForfeiting] = useState(false)
  const [isRequestingRematch, setIsRequestingRematch] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [exitError, setExitError] = useState<string | undefined>(undefined)
  const [optimisticMove, setOptimisticMove] = useState<{
    index: number
    mark: PlayerMark
  } | null>(null)

  const opponentId = game && userId
    ? userId === game.player_x
      ? game.player_o
      : userId === game.player_o
        ? game.player_x
        : null
    : null
  const {
    matches,
    error: matchesError,
    realtimeError: matchesRealtimeError,
  } = useMatches(userId ? gameId : null)

  // Extract it to a utility if another caller needs the same calculation.
  const matchScore = useMemo(
    () => matches.reduce(
      (score, match) => {
        if (match.winner === 'draw') {
          score.draws += 1
        } else if (match.winner_id === userId) {
          score.player += 1
        } else if (match.winner_id === opponentId) {
          score.opponent += 1
        }
        return score
      },
      { player: 0, opponent: 0, draws: 0 },
    ),
    [matches, opponentId, userId],
  )

  const board = useMemo(
    () => game?.board.split('').map((cell) => cell === '-' ? null : cell as PlayerMark) ?? [],
    [game?.board],
  )

  useEffect(() => {
    setName(localStorage.getItem('ttt-name') ?? '')
    setShareUrl(window.location.href)
  }, [])

  useEffect(() => {
    if (optimisticMove && game && game.board[optimisticMove.index] !== '-') {
      setOptimisticMove(null)
    }
  }, [game?.board, optimisticMove])

  useEffect(() => {
    if (status === 'closed' || game?.status === 'closed') {
      router.replace('/')
    }
  }, [game?.status, router, status])

  const cardClassName =
    'min-h-128 w-full max-w-md flex-none overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-xl max-md:mx-auto max-md:min-h-0'

  if (error) {
    return (
      <section className={cardClassName}>
        <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
          <p className="m-0 text-center text-sm text-stone-500" role="alert">{error}</p>
        </div>
      </section>
    )
  }
  if (!game || !userId) {
    return (
      <section className={cardClassName}>
        <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
          <p className="m-0 text-center text-sm text-stone-500" role="status">Loading…</p>
        </div>
      </section>
    )
  }

  const currentGame = game
  const currentStatus = status ?? currentGame.status
  const myMark: PlayerMark | null =
    userId === currentGame.player_x ? 'X' : userId === currentGame.player_o ? 'O' : null
  const scoreboardPlayerName =
    myMark === 'O' ? game.name_o ?? 'Player O' : game.name_x
  const scoreboardOpponentName =
    myMark === 'O' ? game.name_x : game.name_o ?? 'Waiting…'

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setMsg('Link copied.')
    } catch {
      setMsg('Could not copy the link.')
    }
  }

  async function join() {
    setIsJoining(true)
    setMsg(undefined)

    try {
      await joinGame(name)
    } finally {
      setIsJoining(false)
    }
  }

  async function play(cell: number) {
    if (!myMark) return

    setMsg(undefined)
    setMoveError(undefined)
    setOptimisticMove({ index: cell, mark: myMark })

    const error = await playGame(cell)
    if (error) {
      setOptimisticMove(null)
      setMoveError(`Could not save your move. ${error}`)
    }
  }

  async function requestRematch() {
    setMsg(undefined)
    setIsRequestingRematch(true)

    try {
      await requestRematchGame()
    } finally {
      setIsRequestingRematch(false)
    }
  }

  async function acceptRematch() {
    setMsg(undefined)
    setIsRequestingRematch(true)

    try {
      await acceptRematchGame()
    } finally {
      setIsRequestingRematch(false)
    }
  }

  async function forfeitMatch() {
    if (!myMark || currentStatus !== 'playing') return
    if (!window.confirm('Forfeit this match? Your opponent will win.')) return

    setMsg(undefined)
    setIsForfeiting(true)

    try {
      await forfeitMatchGame()
    } finally {
      setIsForfeiting(false)
    }
  }

  async function exitGame() {
    setExitError(undefined)
    setIsClosing(true)

    const closeError = await closeGameSession()
    if (closeError) {
      setExitError(`Could not close the game. ${closeError}`)
      setIsClosing(false)
      return
    }

    router.replace('/')
  }

  return (
    <section className={cardClassName}>
      {msg && <p className="my-3 mb-2.5 h-3 text-center text-xs text-stone-500" role="status">{msg}</p>}
      {!myMark ? (
        currentStatus !== 'waiting' ? (
          <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
            <div className="text-center">
              <span className="text-xs font-bold tracking-[.17em] text-emerald-700">FRIEND GAME</span>
              <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">This game is full</h2>
              <p className="m-0 text-xs text-stone-500">This game already has two players.</p>
            </div>
          </div>
        ) : (
          <JoinForm game={game} name={name} setName={setName} join={join} isJoining={isJoining} />
        )
      ) : (
        <div className="px-8 pb-4 pt-7 max-md:px-6 max-md:pb-4 max-md:pt-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold tracking-[.17em] text-emerald-700">FRIEND GAME</span>
              <h2 className="mt-2 mb-0 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">Your match</h2>
            </div>
            <WeatherIndicator />
          </div>

          <PlayersRow
            firstPlayer={{
              avatar: '×',
              avatarTone: 'player',
              name: game.name_x ?? 'Player X',
              detail: 'PLAYER X',
              isActive: game.turn === 'X' && currentStatus === 'playing',
              turnLabel:
                game.turn === 'X' && currentStatus === 'playing'
                  ? myMark === 'X' ? 'YOUR TURN' : 'THEIR TURN'
                  : '',
            }}
            secondPlayer={{
              avatar: '○',
              avatarTone: 'opponent',
              name: game.name_o ?? 'Waiting…',
              detail: 'PLAYER O',
              isActive: game.turn === 'O' && currentStatus === 'playing',
              turnLabel:
                game.turn === 'O' && currentStatus === 'playing'
                  ? myMark === 'O' ? 'YOUR TURN' : 'THEIR TURN'
                  : '',
            }}
            separator="vs"
          />

          {currentStatus === 'waiting' && (
            <div className="flex h-12 items-center gap-2.5 rounded-lg border border-stone-200 bg-card px-3 text-stone-500 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100">
              <input className="min-w-0 w-full border-0 bg-transparent text-sm text-stone-800 outline-none focus-visible:outline-none" aria-label="Game invite link" readOnly value={shareUrl} />
              <Button variant="outline" onClick={() => void copyLink()}>
                Copy
              </Button>
            </div>
          )}

          <TicTacToeBoard
            board={board}
            playerMark={myMark}
            turn={game.turn}
            status={currentStatus}
            winner={game.winner === 'X' || game.winner === 'O' ? game.winner : null}
            disabled={currentStatus !== 'playing' || game.turn !== myMark}
            optimisticMove={optimisticMove}
            onPlay={play}
          />
          {moveError && (
            <p className="my-2 text-center text-xs text-red-700" role="alert">
              {moveError}
            </p>
          )}

          <StatusBar status={currentStatus} winner={game.winner} myMark={myMark} turn={game.turn} />
          <GameStatus
            status={currentStatus}
            winner={game.winner}
            myMark={myMark}
            turn={game.turn}
            requestRematch={currentStatus === 'rematch' ? acceptRematch : requestRematch}
            forfeitMatch={forfeitMatch}
            exitGame={exitGame}
            isClosing={isClosing}
            isRequestingRematch={isRequestingRematch}
            isForfeiting={isForfeiting}
          />
          {exitError && (
            <p className="my-2 text-center text-xs text-red-700" role="alert">
              {exitError}
            </p>
          )}

          <Scoreboard
            score={matchScore}
            playerName={scoreboardPlayerName}
            opponentName={scoreboardOpponentName}
          />
          {matchesError && (
            <p className="my-2 text-center text-xs text-red-700" role="alert">
              Could not load match history: {matchesError}
            </p>
          )}
          {matchesRealtimeError && (
            <p className="my-2 text-center text-xs text-stone-500" role="status">
              {matchesRealtimeError}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
