'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/atoms/button'
import Board from '@/components/organisms/tic-tac-toe-board'
import PlayersRow from '@/components/organisms/players-row'
import type { PlayerMark } from '@/components/atoms/mark'
import { supabase } from '@/lib/supabase'
import { useGame } from '@/hooks/useGame'
import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'

export default function GamePage() {
  const { id } = useParams<{ id: string }>()
  const { game, userId, error } = useGame(id)
  const [name, setName] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    setName(localStorage.getItem('ttt-name') ?? '')
    setShareUrl(window.location.href)
  }, [])

  if (error) {
    return (
      <GameShell>
        <GameLayout><p>{error}</p></GameLayout>
      </GameShell>
    )
  }
  if (!game || !userId) {
    return (
      <GameShell>
        <GameLayout><p>Loading…</p></GameLayout>
      </GameShell>
    )
  }

  const myMark: PlayerMark | null =
    userId === game.player_x ? 'X' : userId === game.player_o ? 'O' : null

  async function join() {
    setIsJoining(true)
    setMsg(null)

    try {
      const { error } = await supabase.rpc('join_game', {
        p_game_id: id,
        p_name: name.trim(),
      })

      if (error) {
        setMsg(error.message)
      } else {
        localStorage.setItem('ttt-name', name.trim())
      }
    } finally {
      setIsJoining(false)
    }
  }

  async function play(cell: number) {
    setMsg(null)
    const { error } = await supabase.rpc('make_move', {
      p_game_id: id,
      p_cell: cell,
    })
    if (error) setMsg(error.message)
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
    <GameShell>
      <GameLayout>
        <section className="max-w-md pb-0.5 md:flex-1 max-md:max-w-none">
          <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-sage max-md:mb-3.5">A LITTLE FRIENDLY GAME</p>
          <h1 className="m-0 font-serif text-4xl leading-tight tracking-tighter text-ink md:text-5xl xl:text-6xl">Make your <span className="italic text-[#7d967e]">move.</span></h1>
          <p className="my-6 mb-10 max-w-sm text-sm leading-[1.75] text-copy max-md:my-4 max-md:mb-0 max-md:text-sm">
            Share the link and take turns filling the grid. First to get three in a row wins.
          </p>
        </section>

        <section className="min-h-128 w-full max-w-md flex-none overflow-hidden rounded-2xl border border-line-soft bg-card shadow-[0_16px_55px_rgba(57,62,50,.06)] max-md:mx-auto max-md:min-h-0">
          {!myMark ? (
            game.status !== 'waiting' ? (
              <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
                <div className="text-center">
                  <span className="text-xs font-bold tracking-[.17em] text-[#87927f]">FRIEND GAME</span>
                  <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-[#343d35]">This game is full</h2>
                  <p className="m-0 text-xs text-[#898c84]">This game already has two players.</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
                <div className="text-center">
                  <span className="text-xs font-bold tracking-[.17em] text-[#87927f]">YOU’RE INVITED</span>
                  <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-[#343d35]">{game.name_x} invited you!</h2>
                  <p className="m-0 text-xs text-[#898c84]">Choose a name to join the game.</p>
                </div>
                <form
                  className="mt-7"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <label className="mb-2 block text-xs font-bold tracking-[.13em] text-[#6e756b]" htmlFor="player-name">YOUR NAME</label>
                  <div className="flex h-12 items-center gap-2.5 rounded-lg border border-[#e5e5dc] bg-card px-3 text-[#90958b] focus-within:border-[#94aa93] focus-within:shadow-[0_0_0_3px_#edf2eb]">
                    <input
                      className="min-w-0 w-full border-0 bg-transparent text-sm text-[#343d35] outline-none placeholder:text-[#b3b5ad] focus-visible:outline-none"
                      id="player-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                  <Button
                    className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-sage-dark text-xs font-semibold text-card transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-sage-deep focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50"
                    disabled={!name.trim() || isJoining}
                    aria-busy={isJoining}
                    type="button"
                    onClick={() => void join()}
                  >
                    {isJoining ? 'Joining…' : 'Join game'}
                  </Button>
                  {msg && <p className="my-3 mb-2.5 h-3 text-center text-xs text-[#979990]" role="status">{msg}</p>}
                </form>
              </div>
            )
          ) : (
            <div className="px-8 pb-4 pt-7 max-md:px-6 max-md:pb-4 max-md:pt-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold tracking-[.17em] text-[#87927f]">FRIEND GAME</span>
                  <h2 className="mt-2 mb-0 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-[#343d35]">Your match</h2>
                </div>
              </div>

              <PlayersRow
                firstPlayer={{
                  avatar: '×',
                  avatarTone: 'player',
                  name: game.name_x ?? 'Player X',
                  detail: 'PLAYER X',
                  isActive: game.turn === 'X' && game.status === 'playing',
                }}
                secondPlayer={{
                  avatar: '○',
                  avatarTone: 'opponent',
                  name: game.name_o ?? 'Waiting…',
                  detail: 'PLAYER O',
                  isActive: game.turn === 'O' && game.status === 'playing',
                }}
                separator="vs"
              />

              {game.status === 'waiting' && (
                <div className="flex h-12 items-center gap-2.5 rounded-lg border border-[#e5e5dc] bg-card px-3 text-[#90958b] focus-within:border-[#94aa93] focus-within:shadow-[0_0_0_3px_#edf2eb]">
                  <input className="min-w-0 w-full border-0 bg-transparent text-sm text-[#343d35] outline-none focus-visible:outline-none" aria-label="Game invite link" readOnly value={shareUrl} />
                  <Button variant="outline" onClick={() => void copyLink()}>
                    Copy
                  </Button>
                </div>
              )}

              <p className="my-3 mb-2.5 h-3 text-center text-xs text-[#979990]" aria-live="polite">
                {game.status === 'waiting'
                  ? 'Waiting for your friend to join…'
                  : game.status === 'finished'
                    ? game.winner === 'draw'
                      ? "It's a draw!"
                      : game.winner === myMark
                        ? 'You won! 🎉'
                        : 'You lost.'
                    : game.turn === myMark
                      ? 'Your turn'
                      : "Opponent's turn"}
              </p>

              <Board
                board={game.board.split('').map((cell) =>
                  cell === '-' ? null : cell as PlayerMark,
                )}
                playerMark={myMark}
                disabled={game.status !== 'playing' || game.turn !== myMark}
                onPlay={play}
              />

              {msg && <p className="my-3 mb-2.5 h-3 text-center text-xs text-[#979990]" role="status">{msg}</p>}
            </div>
          )}
        </section>
      </GameLayout>
    </GameShell>
  )
}