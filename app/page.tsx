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
        <div className="max-w-[430px] pb-[2px] max-[680px]:max-w-none">
          <p className="mb-[23px] flex items-center gap-2 text-[10px] font-bold tracking-[.17em] text-sage max-[680px]:mb-[14px]"><Sparkles size={14} /> YOUR DAILY BRAIN BREAK</p>
          <h1 className="m-0 font-serif text-[clamp(42px,5.1vw,63px)] leading-[1.06] tracking-[-2.6px] text-ink max-[850px]:text-[48px] max-[680px]:text-[43px] max-[680px]:tracking-[-1.7px]">A little game.<br /><span className="italic text-[#7d967e]">A lovely win.</span></h1>
          <p className="my-[25px] mb-[38px] max-w-[345px] text-sm leading-[1.75] text-copy max-[680px]:my-4 max-[680px]:mb-0 max-[680px]:text-[13px]">Three in a row is all it takes. Take a breath, make a move, and see where the game goes.</p>
          <div className="flex max-w-[354px] items-start gap-[14px] rounded-xl bg-[#f0f0e9] p-[17px_18px] max-[680px]:hidden">
            <div className="grid size-8 flex-none place-items-center rounded-[9px] bg-[#e3e9df] text-lg text-olive">✳</div>
            <div><strong className="mb-[5px] mt-[2px] block font-sans text-xs font-semibold text-[#465348]">Made for a quick reset</strong><p className="m-0 text-[11px] text-soft-copy">One round or ten. This little corner is yours.</p></div>
          </div>
          <div className="mt-[58px] flex items-center gap-3 text-[9px] tracking-[.15em] text-light-copy max-[680px]:hidden"><span className="font-serif text-base italic tracking-normal text-[#778d78]">01</span><div className="h-px w-9 bg-[#d9d9d0]" /><span>PLAY AT YOUR OWN PACE</span></div>
        </div>

        <section className="min-h-[520px] overflow-hidden rounded-[18px] border border-line-soft bg-card shadow-[0_16px_55px_rgba(57,62,50,.06)] max-[850px]:min-h-[500px] max-[680px]:mx-auto max-[680px]:min-h-0 max-[680px]:w-full max-[680px]:max-w-[440px]" aria-label="Tic tac toe game">
          {!playerName ? (
            <div className="flex flex-col items-stretch px-[38px] pb-[26px] pt-[30px] max-[680px]:px-7 max-[680px]:pb-[23px] max-[680px]:pt-[25px]">
              <div className="relative mb-[19px] flex h-[148px] items-center justify-center max-[680px]:mb-[15px] max-[680px]:h-[124px]" aria-hidden="true"><span className="absolute left-[53px] top-[25px] -rotate-[14deg] font-serif text-[42px] text-[#d3a36e]">×</span><span className="absolute bottom-[19px] right-[46px] font-serif text-[45px] text-[#8fa88b]">○</span><div className="grid rotate-[-5deg] grid-cols-[repeat(3,39px)] grid-rows-[repeat(3,39px)] gap-[3px] rounded-[10px] bg-[#f3f2eb] p-[5px] shadow-[0_8px_22px_rgba(74,89,74,.08)] max-[680px]:grid-cols-[repeat(3,34px)] max-[680px]:grid-rows-[repeat(3,34px)] [&_i]:grid [&_i]:place-items-center [&_i]:rounded-[5px] [&_i]:bg-card [&_i]:font-sans [&_i]:text-[27px] [&_i]:not-italic [&_i]:text-[#65826b] [&_i:nth-child(3)]:text-[#cb9a65] [&_i:nth-child(8)]:text-[#cb9a65]"><i>×</i><i /><i>○</i><i /><i>×</i><i /><i /><i>○</i><i /></div></div>
              <div className="text-center"><span className="text-[9px] font-bold tracking-[.17em] text-[#87927f]">FIRST THINGS FIRST</span><h2 className="my-[9px] mb-2 font-serif text-[29px] font-normal leading-[1.18] tracking-[-.55px] text-[#343d35]">What should we<br />call you?</h2><p className="m-0 text-xs text-[#898c84]">We&apos;ll flip a coin to see who starts.</p></div>
              <form onSubmit={startGame} className="mt-[27px]">
                <label className="mb-2 block text-[9px] font-bold tracking-[.13em] text-[#6e756b]" htmlFor="player-name">YOUR NAME</label>
                <div className="flex h-[47px] items-center gap-[10px] rounded-lg border border-[#e5e5dc] bg-card px-[13px] text-[#90958b] focus-within:border-[#94aa93] focus-within:shadow-[0_0_0_3px_#edf2eb]"><UserRound size={17} /><input className="min-w-0 w-full border-0 bg-transparent text-[13px] text-[#343d35] outline-none placeholder:text-[#b3b5ad] focus-visible:outline-none" id="player-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Jamie" maxLength={24} required autoComplete="given-name" /></div>
                <button className="mt-3 flex h-[47px] w-full cursor-pointer items-center justify-center gap-[9px] rounded-lg border-0 bg-sage-dark text-xs font-semibold text-card transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-sage-deep focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" type="submit">Let&apos;s practice <ArrowRight size={17} /></button>
                <button className="mt-3 flex h-[47px] w-full cursor-pointer items-center justify-center gap-[9px] rounded-lg border-0 bg-sage-dark text-xs font-semibold text-card transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-sage-deep focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50" onClick={handleStartFriendGame} disabled={isLoading}>Invite a friend</button>
              </form>
              <p className="mt-4 text-center text-[10px] text-[#a0a198]">No account needed, just a name for the scoreboard.</p>
            </div>
          ) : (
            <div className="px-[33px] pb-[17px] pt-[29px] max-[680px]:px-6 max-[680px]:pb-[15px] max-[680px]:pt-6 max-[380px]:px-[17px] max-[380px]:pb-[14px] max-[380px]:pt-[22px]">
              <div className="mb-[19px] flex items-center justify-between">
                <div><span className="text-[9px] font-bold tracking-[.17em] text-[#87927f]">ROUND {String(round).padStart(2, '0')}</span><h2 className="mt-[7px] mb-0 font-serif text-[26px] font-normal leading-[1.18] tracking-[-.55px] text-[#343d35]">{roundResult ? 'That was fun.' : computerThinking ? 'Computer is thinking…' : 'Your move.'}</h2></div>
                <button className="grid size-[35px] cursor-pointer place-items-center rounded-[9px] border border-border bg-transparent text-[#7c857a] hover:bg-[#f3f3ed] focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={nextRound} aria-label="Restart round"><RotateCcw size={17} /></button>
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
              {roundResult ? <div className="my-[5px] flex min-h-[38px] items-center gap-[7px] text-[11px] text-[#57735c]" role="status"><Trophy size={16} /> {roundResult}<button className="ml-auto inline-flex cursor-pointer items-center gap-[5px] border-0 bg-transparent text-[10px] font-semibold text-sage-dark focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={nextRound}>Play again <ArrowRight size={14} /></button></div> : <p className="my-[12px] mb-[10px] h-[13px] text-center text-[10px] text-[#979990]">{computerThinking ? 'Thinking up a good move…' : 'Choose any open square to make your move.'}</p>}
              <div className="mt-[11px] flex justify-between border-t border-[#efeee8] px-1 pb-[7px] pt-3 [&_div]:flex [&_div]:flex-col [&_div]:gap-1 [&_div:nth-child(2)]:text-center [&_div:last-child]:text-right [&_span]:text-[8px] [&_span]:uppercase [&_span]:tracking-[.08em] [&_span]:text-[#96988f] [&_strong]:font-serif [&_strong]:text-[18px] [&_strong]:font-normal [&_strong]:text-[#465247]"><div><span>{playerName}</span><strong>{score.player}</strong></div><div><span>DRAWS</span><strong>{score.draws}</strong></div><div><span>COMPUTER</span><strong>{score.computer}</strong></div></div>
              <button className="mx-auto mt-[5px] block cursor-pointer border-0 bg-transparent px-2 py-[5px] text-[9px] text-[#92948c] hover:text-sage-dark focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" onClick={changePlayer}>Change player</button>
            </div>
          )}
        </section>
      </GameLayout>
    </GameShell>
  )
}
