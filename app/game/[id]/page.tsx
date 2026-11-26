'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/atoms/button'
import Board from '@/components/organisms/tic-tac-toe-board'
import type { PlayerMark } from '@/components/atoms/mark'
import { supabase } from '@/lib/supabase'
import { useGame } from '@/hooks/useGame'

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

  if (error) return <p>{error}</p>
  if (!game || !userId) return <p>Loading…</p>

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
    <div className="game-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark"><span>×</span><span>○</span></span>
          <span>little grid<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-note"><span className="online-dot" /> FRIEND GAME</span>
      </header>

      <main className="game-layout">
        <section className="intro-column">
          <p className="eyebrow">A LITTLE FRIENDLY GAME</p>
          <h1>Make your <span>move.</span></h1>
          <p className="intro-copy">
            Share the link and take turns filling the grid. First to get three in a row wins.
          </p>
        </section>

        <section className="play-card">
          {!myMark ? (
            game.status !== 'waiting' ? (
              <div className="welcome-screen">
                <div className="welcome-copy">
                  <span className="step-label">FRIEND GAME</span>
                  <h2>This game is full</h2>
                  <p>This game already has two players.</p>
                </div>
              </div>
            ) : (
              <div className="welcome-screen">
                <div className="welcome-copy">
                  <span className="step-label">YOU’RE INVITED</span>
                  <h2>{game.name_x} invited you!</h2>
                  <p>Choose a name to join the game.</p>
                </div>
                <form
                  className="name-form"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <label htmlFor="player-name">YOUR NAME</label>
                  <div className="input-wrap">
                    <input
                      id="player-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                  <Button
                    className="primary-button"
                    disabled={!name.trim() || isJoining}
                    aria-busy={isJoining}
                    type="button"
                    onClick={() => void join()}
                  >
                    {isJoining ? 'Joining…' : 'Join game'}
                  </Button>
                  {msg && <p className="game-hint" role="status">{msg}</p>}
                </form>
              </div>
            )
          ) : (
            <div className="active-game">
              <div className="game-heading">
                <div>
                  <span className="step-label">FRIEND GAME</span>
                  <h2>Your match</h2>
                </div>
              </div>

              <div className="players-row">
                <div className={`player-chip ${game.turn === 'X' && game.status === 'playing' ? 'is-turn' : ''}`}>
                  <span className="avatar player-avatar">×</span>
                  <span className="player-details">
                    <strong>{game.name_x ?? 'Player X'}</strong>
                    <small>PLAYER X</small>
                  </span>
                </div>
                <span className="versus">vs</span>
                <div className={`player-chip ${game.turn === 'O' && game.status === 'playing' ? 'is-turn' : ''}`}>
                  <span className="avatar bot-avatar">○</span>
                  <span className="player-details">
                    <strong>{game.name_o ?? 'Waiting…'}</strong>
                    <small>PLAYER O</small>
                  </span>
                </div>
              </div>

              {game.status === 'waiting' && (
                <div className="input-wrap">
                  <input aria-label="Game invite link" readOnly value={shareUrl} />
                  <Button variant="outline" onClick={() => void copyLink()}>
                    Copy
                  </Button>
                </div>
              )}

              <p className="game-hint" aria-live="polite">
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

              {msg && <p className="game-hint" role="status">{msg}</p>}
            </div>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>THREE IN A ROW, ONE MOVE AT A TIME</span>
        <span>MADE FOR A LITTLE FUN <b>✳</b></span>
      </footer>
    </div>
  )
}