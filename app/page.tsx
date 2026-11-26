'use client'

import { useEffect, useMemo, useState } from 'react'
import type { SubmitEvent } from 'react'
import { supabase, ensureSession } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowRight, RotateCcw, Sparkles, Trophy, UserRound } from 'lucide-react'
import type { PlayerMark } from '@/components/atoms/mark'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'
import PlayersRow from '@/components/organisms/players-row'
import GameShell from '@/components/templates/game-shell'
import GameLayout from '@/components/templates/game-layout'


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
  const [isLoading, setGameIsLoading] = useState(false);
  const handleStartFriendGame = async () => {
    setGameIsLoading(true);
    try {
      await startFriendGame();
    } finally {
      setGameIsLoading(false);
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
    <GameShell>
      <GameLayout id="home">
        <div className="max-w-md pb-0.5 md:flex-1 max-md:max-w-none">
          <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-sage max-md:mb-3.5"><Sparkles className="size-4" /> YOUR DAILY BRAIN BREAK</p>
          <h1 className="m-0 font-serif text-4xl leading-tight tracking-tighter text-ink md:text-5xl xl:text-6xl">A little game.<br /><span className="italic text-[#7d967e]">A lovely win.</span></h1>
          <p className="my-6 mb-10 max-w-sm text-sm leading-[1.75] text-copy max-md:my-4 max-md:mb-0 max-md:text-sm">Three in a row is all it takes. Take a breath, make a move, and see where the game goes.</p>
          <div className="flex max-w-sm items-start gap-3.5 rounded-xl bg-[#f0f0e9] p-4 px-5 max-md:hidden">
            <div className="grid size-8 flex-none place-items-center rounded-lg bg-[#e3e9df] text-lg text-olive">✳</div>
            <div><strong className="mb-1 mt-0.5 block font-sans text-xs font-semibold text-[#465348]">Made for a quick reset</strong><p className="m-0 text-xs text-soft-copy">One round or ten. This little corner is yours.</p></div>
          </div>
          <div className="mt-14 flex items-center gap-3 text-xs tracking-[.15em] text-light-copy max-md:hidden"><span className="font-serif text-base italic tracking-normal text-[#778d78]">01</span><div className="h-px w-9 bg-[#d9d9d0]" /><span>PLAY AT YOUR OWN PACE</span></div>
        </div>

        <section className="min-h-128 w-full max-w-md flex-none overflow-hidden rounded-2xl border border-line-soft bg-card shadow-[0_16px_55px_rgba(57,62,50,.06)] max-md:mx-auto max-md:min-h-0" aria-label="Tic tac toe game">
          {!playerName ? (
            <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
              <div className="relative mb-5 flex h-36 items-center justify-center max-md:mb-4 max-md:h-32" aria-hidden="true"><span className="absolute left-12 top-6 -rotate-[14deg] font-serif text-5xl text-[#d3a36e]">×</span><span className="absolute bottom-5 right-12 font-serif text-5xl text-[#8fa88b]">○</span><div className="grid rotate-[-5deg] grid-cols-3 grid-rows-3 gap-1 rounded-lg bg-[#f3f2eb] p-1 shadow-[0_8px_22px_rgba(74,89,74,.08)] max-md:[&_i]:size-9  [&_i]:grid [&_i]:place-items-center [&_i]:rounded [&_i]:bg-card [&_i]:font-sans [&_i]:text-2xl [&_i]:not-italic [&_i]:text-[#65826b] [&_i:nth-child(3)]:text-[#cb9a65] [&_i:nth-child(8)]:text-[#cb9a65]"><i>×</i><i /><i>○</i><i /><i>×</i><i /><i /><i>○</i><i /></div></div>
              <div className="text-center"><span className="text-xs font-bold tracking-[.17em] text-[#87927f]">FIRST THINGS FIRST</span><h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-[#343d35]">What should we<br />call you?</h2><p className="m-0 text-xs text-[#898c84]">We&apos;ll flip a coin to see who starts.</p></div>
              <form onSubmit={startGame} className="mt-7">
                <label className="mb-2 block text-xs font-bold tracking-[.13em] text-[#6e756b]" htmlFor="player-name">YOUR NAME</label>
                <div className="flex h-12 items-center gap-2.5 rounded-lg border border-[#e5e5dc] bg-card px-3 text-[#90958b] focus-within:border-[#94aa93] focus-within:shadow-[0_0_0_3px_#edf2eb]"><UserRound className="size-4" /><input className="min-w-0 w-full border-0 bg-transparent text-sm text-[#343d35] outline-none placeholder:text-[#b3b5ad] focus-visible:outline-none" id="player-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Jamie" maxLength={24} required autoComplete="given-name" /></div>
                <button className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-sage-dark text-xs font-semibold text-card transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-sage-deep focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" type="submit">Let&apos;s practice <ArrowRight className="size-4" /></button>
                <button className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-sage-dark text-xs font-semibold text-card transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-sage-deep focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50" onClick={handleStartFriendGame} disabled={isLoading}>Invite a friend</button>
              </form>
              <p className="mt-4 text-center text-xs text-[#a0a198]">No account needed, just a name for the scoreboard.</p>
            </div>
          ) : (
            <div className="px-8 pb-4 pt-7 max-md:px-6 max-md:pb-4 max-md:pt-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-6">
              <div className="mb-5 flex items-center justify-between">
                <div><span className="text-xs font-bold tracking-[.17em] text-[#87927f]">ROUND {String(round).padStart(2, '0')}</span><h2 className="mt-2 mb-0 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-[#343d35]">{roundResult ? 'That was fun.' : computerThinking ? 'Computer is thinking…' : 'Your move.'}</h2></div>
                <button className="grid size-9 cursor-pointer place-items-center rounded-lg border border-border bg-transparent text-[#7c857a] hover:bg-[#f3f3ed] focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={nextRound} aria-label="Restart round"><RotateCcw className="size-4" /></button>
              </div>
              <PlayersRow
                firstPlayer={{
                  avatar: playerName.charAt(0).toUpperCase(),
                  avatarTone: 'player',
                  name: playerName,
                  detail: `${playerMark} · YOU`,
                  isActive: !computerThinking && !roundResult,
                  turnLabel: !computerThinking && !roundResult ? 'YOUR TURN' : '',
                }}
                secondPlayer={{
                  avatar: '✳',
                  avatarTone: 'opponent',
                  name: 'Computer',
                  detail: `${computerMark} · BOT`,
                  isActive: computerThinking,
                  turnLabel: computerThinking ? 'THINKING' : '',
                }}
              />
              <TicTacToeBoard
                board={board}
                setBoard={setBoard}
                playerMark={playerMark}
                disabled={Boolean(result || computerThinking || roundResult)}
              />
              {roundResult ? <div className="my-1 flex min-h-10 items-center gap-2 text-xs text-[#57735c]" role="status"><Trophy className="size-4" /> {roundResult}<button className="ml-auto inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent text-xs font-semibold text-sage-dark focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={nextRound}>Play again <ArrowRight className="size-3.5" /></button></div> : <p className="my-3 mb-2.5 h-3 text-center text-xs text-[#979990]">{computerThinking ? 'Thinking up a good move…' : 'Choose any open square to make your move.'}</p>}
              <div className="mt-3 flex justify-between border-t border-[#efeee8] px-1 pb-2 pt-3 [&_div]:flex [&_div]:flex-col [&_div]:gap-1 [&_div:nth-child(2)]:text-center [&_div:last-child]:text-right [&_span]:text-xs [&_span]:uppercase [&_span]:tracking-[.08em] [&_span]:text-[#96988f] [&_strong]:font-serif [&_strong]:text-lg [&_strong]:font-normal [&_strong]:text-[#465247]"><div><span>{playerName}</span><strong>{score.player}</strong></div><div><span>DRAWS</span><strong>{score.draws}</strong></div><div><span>COMPUTER</span><strong>{score.computer}</strong></div></div>
              <button className="mx-auto mt-1 block cursor-pointer border-0 bg-transparent px-2 py-1 text-xs text-[#92948c] hover:text-sage-dark focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={changePlayer}>Change player</button>
            </div>
          )}
        </section>
      </GameLayout>
    </GameShell>
  )
}
