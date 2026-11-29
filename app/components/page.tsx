'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Button } from '@/components/atoms/button'
import Mark, { type PlayerMark } from '@/components/atoms/mark'
import StatusBar, { type StatusBarProps } from '@/components/atoms/status-bar'
import WeatherIndicator, { WeatherIndicatorView } from '@/components/atoms/weather-indicator'
import BoardCell from '@/components/molecules/board-cell'
import PlayerChip from '@/components/molecules/player-chip'
import Scoreboard from '@/components/molecules/scoreboard'
import GameStatus, { type GameStatusProps } from '@/components/organisms/game-status'
import PlayersRow from '@/components/organisms/players-row'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'
import GameShell from '@/components/templates/game-shell'
import type { LocalWeatherState } from '@/hooks/useLocalWeather'

const noOp = () => {}

const weatherVariants: { label: string; state: LocalWeatherState }[] = [
  { label: 'Request location', state: { status: 'idle' } },
  { label: 'Locating', state: { status: 'locating' } },
  { label: 'Loading weather', state: { status: 'loading' } },
  {
    label: 'Location denied',
    state: {
      status: 'error',
      message: 'Allow location access in your browser to show local weather.',
    },
  },
  { label: 'Clear day', state: { status: 'ready', weather: { weatherCode: 0, isDay: true } } },
  { label: 'Clear night', state: { status: 'ready', weather: { weatherCode: 0, isDay: false } } },
  { label: 'Cloudy', state: { status: 'ready', weather: { weatherCode: 3, isDay: true } } },
  { label: 'Rainy', state: { status: 'ready', weather: { weatherCode: 61, isDay: true } } },
]

const statusBarVariants: { label: string; props: StatusBarProps }[] = [
  { label: 'Waiting', props: { status: 'waiting', myMark: 'X', turn: 'X', winner: null } },
  { label: 'Your turn', props: { status: 'playing', myMark: 'X', turn: 'X', winner: null } },
  { label: 'Your opponent’s turn', props: { status: 'playing', myMark: 'X', turn: 'O', winner: null } },
  { label: 'Win', props: { status: 'finished', myMark: 'X', turn: 'O', winner: 'X' } },
  { label: 'Draw', props: { status: 'finished', myMark: 'X', turn: 'O', winner: 'draw' } },
  { label: 'Rematch requested', props: { status: 'rematch', myMark: 'X', turn: 'O', winner: 'X' } },
]

const gameStatusActions = {
  requestRematch: noOp,
  forfeitMatch: noOp,
  exitGame: noOp,
}

const gameStatusVariants: { label: string; props: GameStatusProps }[] = [
  {
    label: 'In progress',
    props: {
      status: 'playing',
      myMark: 'X',
      turn: 'X',
      winner: null,
      isRequestingRematch: false,
      isForfeiting: false,
      isClosing: false,
      ...gameStatusActions,
    },
  },
  {
    label: 'Round finished',
    props: {
      status: 'finished',
      myMark: 'X',
      turn: 'O',
      winner: 'X',
      isRequestingRematch: false,
      isForfeiting: false,
      isClosing: false,
      ...gameStatusActions,
    },
  },
  {
    label: 'Rematch requested by you',
    props: {
      status: 'rematch',
      myMark: 'X',
      turn: 'X',
      winner: 'X',
      isRequestingRematch: false,
      isForfeiting: false,
      isClosing: false,
      ...gameStatusActions,
    },
  },
  {
    label: 'Rematch requested by opponent',
    props: {
      status: 'rematch',
      myMark: 'X',
      turn: 'O',
      winner: 'X',
      isRequestingRematch: false,
      isForfeiting: false,
      isClosing: false,
      ...gameStatusActions,
    },
  },
]

export default function ComponentsPage() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [previewCell, setPreviewCell] = useState<PlayerMark | null>(null)
  const moveCount = board.filter(Boolean).length
  const currentMark: PlayerMark = moveCount % 2 === 0 ? 'X' : 'O'

  function resetBoard() {
    setBoard(Array(9).fill(null))
  }

  return (
    <GameShell>
      <main className="mx-auto w-full max-w-5xl flex-1 py-16 pb-18 max-md:max-w-full max-md:py-10 max-md:pb-12">
        <div className="mb-12 max-md:mb-9">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-emerald-700">A LITTLE LOOK UNDER THE HOOD</p>
          <h1 className="m-0 font-serif text-4xl md:text-5xl leading-[1.1] tracking-tight text-stone-800">Component library<span className="text-amber-600">.</span></h1>
          <p className="mt-4 mb-0 max-w-xl text-sm leading-[1.7] text-stone-500">Reusable pieces that make up Little Wins, from small building blocks to the complete game board.</p>
        </div>

        <section className="mt-10" aria-labelledby="atoms-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-emerald-700">01</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-stone-800" id="atoms-heading">Atoms</h2>
              <p className="mt-1 mb-0 text-xs text-stone-500">Small, reusable interface building blocks.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <article className="min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Mark</h3>
                <code className="text-xs text-stone-400">atoms/mark</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">The X and O symbols used to represent each player.</p>
              <div className="flex min-h-20 items-center gap-5.5 rounded-lg bg-stone-50 p-4 [&>div]:flex [&>div]:items-center [&>div]:gap-2 [&>div]:text-xs [&>div]:text-stone-500 [&_span:first-child]:grid [&_span:first-child]:size-10 [&_span:first-child]:place-items-center [&_span:first-child]:rounded-lg [&_span:first-child]:bg-card">
                <div><span className="text-2xl text-emerald-600"><Mark value="X" /></span><span>X mark</span></div>
                <div><span className="text-2xl text-amber-600"><Mark value="O" /></span><span>O mark</span></div>
              </div>
            </article>

            <article className="min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Button</h3>
                <code className="text-xs text-stone-400">atoms/button</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">A shared button primitive with variant and size options.</p>
              <div className="flex min-h-20 flex-wrap items-center gap-2 rounded-lg bg-stone-50 p-4">
                <Button>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </article>

            <ComponentCard
              title="Weather indicator"
              path="atoms/weather-indicator"
              description="An opt-in local-weather control with permission, loading, error, and weather-condition variants."
            >
              <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-card p-3">
                <span className="text-[10px] text-stone-500">Interactive opt-in</span>
                <WeatherIndicator />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {weatherVariants.map(({ label, state }) => (
                  <div key={label} className="flex min-h-18 flex-col justify-between gap-2 rounded-lg bg-card p-3">
                    <span className="text-[10px] text-stone-500">{label}</span>
                    <WeatherIndicatorView state={state} onRequestWeather={noOp} />
                  </div>
                ))}
              </div>
            </ComponentCard>

            <ComponentCard
              title="Status bar"
              path="atoms/status-bar"
              description="Short accessible game messages for waiting, turns, results, and rematch requests."
            >
              <div className="grid gap-2">
                {statusBarVariants.map(({ label, props }) => (
                  <div key={label} className="rounded-lg bg-card p-3">
                    <span className="text-[10px] text-stone-400">{label}</span>
                    <StatusBar {...props} />
                  </div>
                ))}
              </div>
            </ComponentCard>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="molecules-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-emerald-700">02</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-stone-800" id="molecules-heading">Molecules</h2>
              <p className="mt-1 mb-0 text-xs text-stone-500">Combinations of atoms with a focused purpose.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <article className="min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Board cell</h3>
                <code className="text-xs text-stone-400">molecules/board-cell</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">An accessible game square that displays a mark and handles a move.</p>
              <div className="flex min-h-20 flex-wrap gap-3 rounded-lg bg-stone-50 p-4">
                <div className="flex flex-col items-center gap-2 text-xs text-stone-500"><BoardCell className="size-13 rounded-lg" markClassName="text-3xl" value={previewCell} row={1} column={1} disabled={false} onPlay={() => setPreviewCell((current) => current ? null : 'X')} /><span>Interactive</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-stone-500"><BoardCell className="size-13 rounded-lg" markClassName="text-3xl" value="X" row={1} column={2} disabled onPlay={() => {}} /><span>X mark</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-stone-500"><BoardCell className="size-13 rounded-lg" markClassName="text-2xl" value="O" row={1} column={3} disabled onPlay={() => {}} /><span>O mark</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-stone-500"><BoardCell className="size-13 rounded-lg" value={null} row={2} column={1} disabled onPlay={() => {}} /><span>Disabled</span></div>
              </div>
            </article>

            <article className="min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Player chip</h3>
                <code className="text-xs text-stone-400">molecules/player-chip</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">A player identity with an avatar, mark, and optional turn status.</p>
              <div className="grid gap-2 rounded-lg bg-stone-50 p-4">
                <PlayerChip
                  avatar="J"
                  avatarTone="player"
                  name="Jamie"
                  detail="X · YOU"
                  isActive
                  turnLabel="YOUR TURN"
                />
                <PlayerChip
                  avatar="✳"
                  avatarTone="opponent"
                  name="Computer"
                  detail="O · BOT"
                  turnLabel="THINKING"
                />
              </div>
            </article>

            <ComponentCard
              title="Scoreboard"
              path="molecules/scoreboard"
              description="A compact score summary for practice and friend games."
            >
              <div className="grid gap-4">
                <div className="rounded-lg bg-card px-3">
                  <span className="text-[10px] text-stone-400">Practice game</span>
                  <Scoreboard
                    score={{ player: 3, opponent: 2, draws: 1 }}
                    playerName="Jamie"
                    opponentName="Computer"
                  />
                </div>
                <div className="rounded-lg bg-card px-3">
                  <span className="text-[10px] text-stone-400">Friend game</span>
                  <Scoreboard
                    score={{ player: 4, opponent: 3, draws: 2 }}
                    playerName="Jamie"
                    opponentName="Taylor"
                  />
                </div>
                <div className="rounded-lg bg-card px-3">
                  <span className="text-[10px] text-stone-400">Scoreless</span>
                  <Scoreboard
                    score={{ player: 0, opponent: 0, draws: 0 }}
                    playerName="Jamie"
                    opponentName="Taylor"
                  />
                </div>
              </div>
            </ComponentCard>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="organisms-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-emerald-700">03</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-stone-800" id="organisms-heading">Organisms</h2>
              <p className="mt-1 mb-0 text-xs text-stone-500">Complete interface sections built from smaller components.</p>
            </div>
          </div>
          <article className="mb-4 min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
            <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
              <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Players row</h3>
              <code className="text-xs text-stone-400">organisms/players-row</code>
            </div>
            <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">A versus row that combines two player chips and a separator.</p>
            <div className="rounded-lg bg-stone-50 p-4.5 [&>div]:mb-0">
              <PlayersRow
                firstPlayer={{
                  avatar: '×',
                  avatarTone: 'player',
                  name: 'Jamie',
                  detail: 'PLAYER X',
                  isActive: true,
                }}
                secondPlayer={{
                  avatar: '○',
                  avatarTone: 'opponent',
                  name: 'Taylor',
                  detail: 'PLAYER O',
                  isActive: false,
                }}
                separator="vs"
              />
            </div>
          </article>
          <article className="mb-4 min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
            <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
              <h3 className="m-0 font-serif text-lg font-normal text-stone-700">Tic-tac-toe board</h3>
              <code className="text-xs text-stone-400">organisms/tic-tac-toe-board</code>
            </div>
            <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">A playable board composed of nine board cells. Take turns placing X and O.</p>
            <div className="rounded-lg bg-stone-50 p-4.5">
              <div className="mb-3.5 flex items-center justify-between text-xs text-stone-500">
                <span>Current turn: <strong className="text-emerald-700-dark">{currentMark}</strong></span>
                <Button variant="outline" size="sm" onClick={resetBoard}>
                  <RotateCcw aria-hidden="true" />
                  Reset
                </Button>
              </div>
              <div className="mx-auto w-full max-w-sm">
                <TicTacToeBoard
                  board={board}
                  setBoard={setBoard}
                  playerMark={currentMark}
                  disabled={moveCount === 9}
                  className="gap-2"
                  cellClassName="rounded-lg"
                  markClassName="text-4xl md:text-5xl"
                />
              </div>
            </div>
          </article>
          <ComponentCard
            title="Game status actions"
            path="organisms/game-status"
            description="Contextual controls for active rounds, completed rounds, and both rematch states."
          >
            <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
              {gameStatusVariants.map(({ label, props }) => (
                <div key={label} className="flex min-h-28 flex-col items-center justify-between gap-3 rounded-lg bg-card p-3">
                  <span className="text-[10px] text-stone-500">{label}</span>
                  <GameStatus {...props} />
                </div>
              ))}
            </div>
          </ComponentCard>
        </section>

        <Link className="mt-10 inline-flex items-center gap-2 text-xs text-emerald-600 no-underline hover:text-emerald-700-deep focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3" href="/">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to the game
        </Link>
      </main>
    </GameShell>
  )
}

type ComponentCardProps = {
  title: string
  path: string
  description: string
  children: ReactNode
}

function ComponentCard({ title, path, description, children }: ComponentCardProps) {
  return (
    <article className="min-w-0 rounded-2xl border border-stone-200 bg-card p-6 shadow-md max-md:p-4.5">
      <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
        <h3 className="m-0 font-serif text-lg font-normal text-stone-700">{title}</h3>
        <code className="text-xs text-stone-400">{path}</code>
      </div>
      <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-stone-500">{description}</p>
      <div className="rounded-lg bg-stone-50 p-4.5">{children}</div>
    </article>
  )
}
