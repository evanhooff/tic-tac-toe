'use client'

import { useEffect, useMemo, useState } from 'react'
import type { SubmitEvent } from 'react'
import { supabase, ensureSession } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, RotateCcw, Sparkles, Trophy, UserRound } from 'lucide-react'
import type { PlayerMark } from '@/components/atoms/mark'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'


const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function getWinner(board: Cell[]) {
  for (const line of wins) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return board.every(Boolean) ? 'draw' : null
}

function chooseComputerMove(board: Cell[], computer: PlayerMark, player: PlayerMark) {
  const available = board.flatMap((cell, index) => cell ? [] : [index])
  const immediateWin = available.find((index) => {
    const next = [...board]
    next[index] = computer
    return getWinner(next) === computer
  })
  if (immediateWin !== undefined) return immediateWin
  const block = available.find((index) => {
    const next = [...board]
    next[index] = player
    return getWinner(next) === player
  })
  if (block !== undefined) return block
  if (!board[4]) return 4
  const corners = available.filter((index) => [0, 2, 6, 8].includes(index))
  const choices = corners.length ? corners : available
  return choices[Math.floor(Math.random() * choices.length)]
}

export default function Page() {
  const [name, setName] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [playerMark, setPlayerMark] = useState<PlayerMark>('X')
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [score, setScore] = useState({ player: 0, computer: 0, draws: 0 })
  const [round, setRound] = useState(1)
  const [roundResult, setRoundResult] = useState<string | null>(null)
  const computerMark: PlayerMark = playerMark === 'X' ? 'O' : 'X'
  const result = useMemo(() => getWinner(board), [board])

  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const handleStartFriendGame = async () => {
    setIsLoading(true);
    try {
      await startFriendGame();
    } finally {
      setIsLoading(false);
    }
  };
  async function startFriendGame() {
    try {
      await ensureSession();
      const { data, error } = await supabase.rpc('create_game', { p_name: name });
      if (error) throw error;
      localStorage.setItem('ttt-name', name);   // remember for joining later
      router.push(`/game/${data}`);
    } catch (e: any) {
      alert(e.message ?? 'Could not create game');
    }
  }

  useEffect(() => {
    const moveCount = board.filter(Boolean).length
    const computerTurn = moveCount % 2 === (computerMark === 'X' ? 0 : 1)
    if (!playerName || result || moveCount === 9 || !computerTurn) return
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(board, computerMark, playerMark)
      setBoard((current) => current[move] ? current : current.map((cell, index) => index === move ? computerMark : cell))
    }, 550)
    return () => window.clearTimeout(timer)
  }, [board, computerMark, playerMark, playerName, result])

  useEffect(() => {
    if (!result || roundResult) return
    if (result === 'draw') {
      setScore((current) => ({ ...current, draws: current.draws + 1 }))
      setRoundResult('A lovely stalemate.')
    } else if (result === playerMark) {
      setScore((current) => ({ ...current, player: current.player + 1 }))
      setRoundResult('You got this one!')
    } else {
      setScore((current) => ({ ...current, computer: current.computer + 1 }))
      setRoundResult('The computer takes this round.')
    }
  }, [result, playerMark, roundResult])

  function startGame(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return
    setPlayerName(cleanName)
    setPlayerMark(Math.random() < 0.5 ? 'X' : 'O')
    setBoard(Array(9).fill(null))
    setRoundResult(null)
  }

  function nextRound() {
    setBoard(Array(9).fill(null))
    setRound((current) => current + 1)
    setRoundResult(null)
  }

  function changePlayer() {
    setPlayerName('')
    setName('')
    setBoard(Array(9).fill(null))
    setRoundResult(null)
    setScore({ player: 0, computer: 0, draws: 0 })
    setRound(1)
  }

  const moveCount = board.filter(Boolean).length
  const computerThinking = Boolean(playerName && !result && !roundResult && moveCount % 2 === (computerMark === 'X' ? 0 : 1))

  return (
    <main className="game-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Little Wins home">
          <span className="brand-mark"><span>×</span><span>○</span></span>
          <span>little wins<span className="brand-period">.</span></span>
        </a>
        <nav className="topbar-actions" aria-label="Main navigation">
          <Link className="topbar-link" href="/components">Components</Link>
          <div className="topbar-note"><span className="online-dot" /> A little friendly competition</div>
        </nav>
      </header>

      <section className="game-layout" id="home">
        <div className="intro-column">
          <p className="eyebrow"><Sparkles size={14} /> YOUR DAILY BRAIN BREAK</p>
          <h1>A little game.<br /><span>A lovely win.</span></h1>
          <p className="intro-copy">Three in a row is all it takes. Take a breath, make a move, and see where the game goes.</p>
          <div className="how-card">
            <div className="how-icon">✳</div>
            <div><strong>Made for a quick reset</strong><p>One round or ten. This little corner is yours.</p></div>
          </div>
          <div className="side-footer"><span>01</span><div /><span>PLAY AT YOUR OWN PACE</span></div>
        </div>

        <section className="play-card" aria-label="Tic tac toe game">
          {!playerName ? (
            <div className="welcome-screen">
              <div className="welcome-illustration" aria-hidden="true"><span className="float-mark x-mark">×</span><span className="float-mark o-mark">○</span><div className="mini-board"><i>×</i><i /><i>○</i><i /><i>×</i><i /><i /><i>○</i><i /></div></div>
              <div className="welcome-copy"><span className="step-label">FIRST THINGS FIRST</span><h2>What should we<br />call you?</h2><p>We&apos;ll flip a coin to see who starts.</p></div>
              <form onSubmit={startGame} className="name-form">
                <label htmlFor="player-name">YOUR NAME</label>
                <div className="input-wrap"><UserRound size={17} /><input id="player-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Jamie" maxLength={24} required autoComplete="given-name" /></div>
                <button className="primary-button" type="submit">Let&apos;s play <ArrowRight size={17} /></button>
                <button className="primary-button" onClick={handleStartFriendGame} disabled={isLoading}>Let&apos;s play <ArrowRight size={17} /></button>
              </form>
              <p className="privacy-note">No account needed, just a name for the scoreboard.</p>
            </div>
          ) : (
            <div className="active-game">
              <div className="game-heading">
                <div><span className="step-label">ROUND {String(round).padStart(2, '0')}</span><h2>{roundResult ? 'That was fun.' : computerThinking ? 'Computer is thinking…' : 'Your move.'}</h2></div>
                <button className="icon-button" onClick={nextRound} aria-label="Restart round"><RotateCcw size={17} /></button>
              </div>
              <div className="players-row">
                <div className={`player-chip ${!computerThinking && !roundResult ? 'is-turn' : ''}`}><span className="avatar player-avatar">{playerName.charAt(0).toUpperCase()}</span><span className="player-details"><strong>{playerName}</strong><small>{playerMark} · YOU</small></span><span className="turn-indicator">{!computerThinking && !roundResult ? 'YOUR TURN' : ''}</span></div>
                <span className="versus">VS</span>
                <div className={`player-chip computer-chip ${computerThinking ? 'is-turn' : ''}`}><span className="avatar bot-avatar">✳</span><span className="player-details"><strong>Computer</strong><small>{computerMark} · BOT</small></span><span className="turn-indicator">{computerThinking ? 'THINKING' : ''}</span></div>
              </div>
              <TicTacToeBoard
                board={board}
                setBoard={setBoard}
                playerMark={playerMark}
                disabled={Boolean(result || computerThinking || roundResult)}
              />
              {roundResult ? <div className="result-banner" role="status"><Trophy size={16} /> {roundResult}<button onClick={nextRound}>Play again <ArrowRight size={14} /></button></div> : <p className="game-hint">{computerThinking ? 'Thinking up a good move…' : 'Choose any open square to make your move.'}</p>}
              <div className="score-strip"><div><span>{playerName}</span><strong>{score.player}</strong></div><div><span>DRAWS</span><strong>{score.draws}</strong></div><div><span>COMPUTER</span><strong>{score.computer}</strong></div></div>
              <button className="change-player" onClick={changePlayer}>Change player</button>
            </div>
          )}
        </section>
      </section>
      <footer className="page-footer"><span>GOOD GAMES, GOOD MOODS.</span><span>MADE FOR THE MOMENT <b>✳</b></span></footer>
    </main>
  )
}
