'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/atoms/button'
import type { PlayerMark } from '@/components/atoms/mark'
import WelcomeIllustration from '@/components/molecules/welcome-illustration'
import Scoreboard, { mapScoreToScoreboardProps } from '@/components/molecules/scoreboard'
import PlayersRow from '@/components/organisms/players-row'
import TicTacToeBoard from '@/components/organisms/tic-tac-toe-board'
import { useGame } from '@/hooks/useGame'
import { ensureSession, supabase } from '@/lib/supabase'
import { UserRound } from 'lucide-react'

type FriendGameProps = {
  gameId: string
}

export default function FriendGame({ gameId }: FriendGameProps) {
  const { game, matches, userId, error } = useGame(gameId)
  const [name, setName] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)
  const [isForfeiting, setIsForfeiting] = useState(false)
  const [isRequestingRematch, setIsRequestingRematch] = useState(false)

  useEffect(() => {
    setName(localStorage.getItem('ttt-name') ?? '')
    setShareUrl(window.location.href)
  }, [])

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
  const myMark: PlayerMark | null =
    userId === currentGame.player_x ? 'X' : userId === currentGame.player_o ? 'O' : null
  const opponentId =
    userId === currentGame.player_x ? currentGame.player_o : currentGame.player_x
  const scoreboardPlayerName =
    myMark === 'O' ? game.name_o ?? 'Player O' : game.name_x
  const scoreboardOpponentName =
    myMark === 'O' ? game.name_x : game.name_o ?? 'Waiting…'
  const totalScore = matches.reduce(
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
  )

  async function join() {
    setIsJoining(true)
    setMsg(null)

    try {
      await ensureSession()
      const { error } = await supabase.rpc('join_game', {
        p_game_id: gameId,
        p_name: name.trim(),
      })

      if (error) {
        setMsg(error.message)
      } else {
        localStorage.setItem('ttt-name', name.trim())
      }
    } catch (cause) {
      setMsg(
        cause instanceof Error
          ? cause.message
          : 'Could not authenticate or join the game.',
      )
    } finally {
      setIsJoining(false)
    }
  }

  async function play(cell: number) {
    setMsg(null)
    const { error } = await supabase.rpc('make_move', {
      p_game_id: gameId,
      p_cell: cell,
    })
    if (error) setMsg(error.message)
  }

  async function requestRematch() {
    setMsg(null)
    setIsRequestingRematch(true)

    try {
      const { error } = await supabase.rpc('request_rematch', {
        p_game_id: gameId,
      })
      if (error) setMsg(error.message)
    } catch (cause) {
      setMsg(cause instanceof Error ? cause.message : 'Could not request a rematch.')
    } finally {
      setIsRequestingRematch(false)
    }
  }

  async function acceptRematch() {
    await requestRematch()
  }

  async function forfeitMatch() {
    if (!myMark || currentGame.status !== 'playing') return
    if (!window.confirm('Forfeit this match? Your opponent will win.')) return

    setMsg(null)
    setIsForfeiting(true)
    try {
      const { error } = await supabase.rpc('forfeit', {
        p_game_id: gameId,
      })
      if (error) setMsg(error.message)
    } catch (cause) {
      setMsg(cause instanceof Error ? cause.message : 'Could not forfeit the match.')
    } finally {
      setIsForfeiting(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setMsg('Link copied.')
    } catch {
      setMsg('Could not copy the link.')
    }
  }

  return (
    <section className={cardClassName}>
      {!myMark ? (
        game.status !== 'waiting' ? (
          <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
            <div className="text-center">
              <span className="text-xs font-bold tracking-[.17em] text-emerald-700">FRIEND GAME</span>
              <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">This game is full</h2>
              <p className="m-0 text-xs text-stone-500">This game already has two players.</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
            <WelcomeIllustration />
            <div className="text-center">
              <span className="text-xs font-bold tracking-[.17em] text-emerald-700">YOU’RE INVITED</span>
              <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">{game.name_x} invited you!</h2>
              <p className="m-0 text-xs text-stone-500">Choose a name to join the game.</p>
            </div>
            <form
              className="mt-7"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="mb-2 block text-xs font-bold tracking-[.13em] text-stone-600" htmlFor="player-name">YOUR NAME</label>
              <div className="flex h-12 items-center gap-2.5 rounded-lg border border-stone-200 bg-card px-3 text-stone-500 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100">
                <UserRound className="size-4" />
                <input
                  className="min-w-0 w-full border-0 bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400 focus-visible:outline-none"
                  id="player-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              <Button
                className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-emerald-700 text-xs font-semibold text-stone-50 transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-emerald-900 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50"
                disabled={!name.trim() || isJoining}
                aria-busy={isJoining}
                type="button"
                onClick={() => void join()}
              >
                {isJoining ? 'Joining…' : 'Join game'}
              </Button>
              {msg && <p className="my-3 mb-2.5 h-3 text-center text-xs text-stone-500" role="status">{msg}</p>}
            </form>
          </div>
        )
      ) : (
        <div className="px-8 pb-4 pt-7 max-md:px-6 max-md:pb-4 max-md:pt-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold tracking-[.17em] text-emerald-700">FRIEND GAME</span>
              <h2 className="mt-2 mb-0 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">Your match</h2>
            </div>
          </div>

          <PlayersRow
            firstPlayer={{
              avatar: '×',
              avatarTone: 'player',
              name: game.name_x ?? 'Player X',
              detail: 'PLAYER X',
              isActive: game.turn === 'X' && game.status === 'playing',
              turnLabel:
                game.turn === 'X' && game.status === 'playing'
                  ? myMark === 'X' ? 'YOUR TURN' : 'THEIR TURN'
                  : '',
            }}
            secondPlayer={{
              avatar: '○',
              avatarTone: 'opponent',
              name: game.name_o ?? 'Waiting…',
              detail: 'PLAYER O',
              isActive: game.turn === 'O' && game.status === 'playing',
              turnLabel:
                game.turn === 'O' && game.status === 'playing'
                  ? myMark === 'O' ? 'YOUR TURN' : 'THEIR TURN'
                  : '',
            }}
            separator="vs"
          />

          <TicTacToeBoard
            board={game.board.split('').map((cell) =>
              cell === '-' ? null : cell as PlayerMark,
            )}
            playerMark={myMark}
            turn={game.turn}
            disabled={game.status !== 'playing' || game.turn !== myMark}
            onPlay={play}
          />

          <p className="my-3 mb-2.5 h-3 text-center text-xs text-stone-500" role="status" aria-live="polite">
            {msg ?? (
              game.status === 'waiting'
                ? 'Waiting for your friend to join…'
                : game.status === 'forfeit'
                  ? game.winner === myMark
                    ? 'Your opponent forfeited. You won!'
                    : 'You forfeited this match.'
                  : game.status === 'finished'
                  ? game.winner === 'draw'
                    ? "It's a draw!"
                    : game.winner === myMark
                      ? 'You won! 🎉'
                      : 'You lost.'
                  : game.status === 'rematch'
                    ? game.turn === myMark
                      ? 'Rematch requested. Waiting for your opponent…'
                      : 'Your opponent requested a rematch.'
                  : game.turn === myMark
                    ? 'Your turn'
                    : "Opponent's turn"
            )}
          </p>

          {game.status === 'waiting' && (
            <div className="flex h-12 items-center gap-2.5 rounded-lg border border-stone-200 bg-card px-3 text-stone-500 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100">
              <input className="min-w-0 w-full border-0 bg-transparent text-sm text-stone-800 outline-none focus-visible:outline-none" aria-label="Game invite link" readOnly value={shareUrl} />
              <Button variant="outline" onClick={() => void copyLink()}>
                Copy
              </Button>
            </div>
          )}

          {game.status === 'playing' && (
            <Button
              className="mx-auto mt-1 block cursor-pointer border-0 bg-transparent px-2 py-1 text-xs text-stone-500 hover:text-red-700 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3"
              type="button"
              disabled={isForfeiting}
              onClick={() => void forfeitMatch()}
            >
              {isForfeiting ? 'Forfeiting…' : 'Forfeit match'}
            </Button>
          )}

          {(game.status === 'finished' || game.status === 'forfeit') && (
            <Button
              className="mx-auto mt-1 flex cursor-pointer items-center justify-center gap-2"
              type="button"
              disabled={!game.player_o || isRequestingRematch}
              onClick={() => void requestRematch()}
            >
              {isRequestingRematch ? 'Requesting…' : 'Rematch'}
            </Button>
          )}

          {game.status === 'rematch' && (
            game.turn === myMark ? (
              <p className="my-2 text-center text-xs text-stone-500" role="status">
                Rematch requested. Waiting for your opponent to accept.
              </p>
            ) : (
              <Button
                className="mx-auto mt-1 flex cursor-pointer items-center justify-center gap-2"
                type="button"
                disabled={isRequestingRematch}
                onClick={() => void acceptRematch()}
              >
                {isRequestingRematch ? 'Starting…' : 'Accept rematch'}
              </Button>
            )
          )}

          <Scoreboard
            {...mapScoreToScoreboardProps(
              totalScore,
              scoreboardPlayerName,
              scoreboardOpponentName,
            )}
          />
        </div>
      )}
    </section>
  )
}
