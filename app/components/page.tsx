'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Button } from '@/components/atoms/button'
import Mark, { type PlayerMark } from '@/components/atoms/mark'
import BoardCell from '@/components/molecules/board-cell'
import PlayerChip from '@/components/molecules/player-chip'
import PlayersRow from '@/components/organisms/players-row'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'
import GameShell from '@/components/templates/game-shell'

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
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-sage">A LITTLE LOOK UNDER THE HOOD</p>
          <h1 className="m-0 font-serif text-4xl md:text-5xl leading-[1.1] tracking-tight text-ink">Component library<span className="text-gold">.</span></h1>
          <p className="mt-4 mb-0 max-w-xl text-sm leading-[1.7] text-copy">Reusable pieces that make up Little Wins, from small building blocks to the complete game board.</p>
        </div>

        <section className="mt-10" aria-labelledby="atoms-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-[#778d78]">01</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-[#343d35]" id="atoms-heading">Atoms</h2>
              <p className="mt-1 mb-0 text-xs text-[#898c84]">Small, reusable interface building blocks.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <article className="min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Mark</h3>
                <code className="text-xs text-[#9a9b92]">atoms/mark</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">The X and O symbols used to represent each player.</p>
              <div className="flex min-h-20 items-center gap-5.5 rounded-lg bg-example p-4 [&>div]:flex [&>div]:items-center [&>div]:gap-2 [&>div]:text-xs [&>div]:text-soft-copy [&_span:first-child]:grid [&_span:first-child]:size-10 [&_span:first-child]:place-items-center [&_span:first-child]:rounded-lg [&_span:first-child]:bg-card">
                <div><span className="text-2xl text-[#66816c]"><Mark value="X" /></span><span>X mark</span></div>
                <div><span className="text-2xl text-[#c89660]"><Mark value="O" /></span><span>O mark</span></div>
              </div>
            </article>

            <article className="min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Button</h3>
                <code className="text-xs text-[#9a9b92]">atoms/button</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">A shared button primitive with variant and size options.</p>
              <div className="flex min-h-20 flex-wrap items-center gap-2 rounded-lg bg-example p-4">
                <Button>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </article>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="molecules-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-[#778d78]">02</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-[#343d35]" id="molecules-heading">Molecules</h2>
              <p className="mt-1 mb-0 text-xs text-[#898c84]">Combinations of atoms with a focused purpose.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <article className="min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Board cell</h3>
                <code className="text-xs text-[#9a9b92]">molecules/board-cell</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">An accessible game square that displays a mark and handles a move.</p>
              <div className="flex min-h-20 flex-wrap gap-3 rounded-lg bg-example p-4">
                <div className="flex flex-col items-center gap-2 text-xs text-soft-copy"><BoardCell className="size-13 rounded-lg" markClassName="text-3xl" value={previewCell} row={1} column={1} disabled={false} onPlay={() => setPreviewCell((current) => current ? null : 'X')} /><span>Interactive</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-soft-copy"><BoardCell className="size-13 rounded-lg" markClassName="text-3xl" value="X" row={1} column={2} disabled onPlay={() => {}} /><span>X mark</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-soft-copy"><BoardCell className="size-13 rounded-lg" markClassName="text-2xl" value="O" row={1} column={3} disabled onPlay={() => {}} /><span>O mark</span></div>
                <div className="flex flex-col items-center gap-2 text-xs text-soft-copy"><BoardCell className="size-13 rounded-lg" value={null} row={2} column={1} disabled onPlay={() => {}} /><span>Disabled</span></div>
              </div>
            </article>

            <article className="min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
              <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
                <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Player chip</h3>
                <code className="text-xs text-[#9a9b92]">molecules/player-chip</code>
              </div>
              <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">A player identity with an avatar, mark, and optional turn status.</p>
              <div className="grid gap-2 rounded-lg bg-example p-4">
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
          </div>
        </section>

        <section className="mt-10" aria-labelledby="organisms-heading">
          <div className="mb-4 flex items-start gap-3.5">
            <span className="font-serif text-base italic text-[#778d78]">03</span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-normal text-[#343d35]" id="organisms-heading">Organisms</h2>
              <p className="mt-1 mb-0 text-xs text-[#898c84]">Complete interface sections built from smaller components.</p>
            </div>
          </div>
          <article className="mb-4 min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
            <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
              <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Players row</h3>
              <code className="text-xs text-[#9a9b92]">organisms/players-row</code>
            </div>
            <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">A versus row that combines two player chips and a separator.</p>
            <div className="rounded-lg bg-example p-4.5 [&>div]:mb-0">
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
          <article className="mb-4 min-w-0 rounded-2xl border border-line-soft bg-card p-6 shadow-[0_8px_26px_rgba(57,62,50,.035)] max-md:p-4.5">
            <div className="flex items-baseline justify-between gap-3 max-md:flex-col max-md:items-start max-md:gap-1">
              <h3 className="m-0 font-serif text-lg font-normal text-[#3e493f]">Tic-tac-toe board</h3>
              <code className="text-xs text-[#9a9b92]">organisms/tic-tac-toe-board</code>
            </div>
            <p className="my-2 mb-4 min-h-8 text-xs leading-[1.6] text-soft-copy">A playable board composed of nine board cells. Take turns placing X and O.</p>
            <div className="rounded-lg bg-example p-4.5">
              <div className="mb-3.5 flex items-center justify-between text-xs text-soft-copy">
                <span>Current turn: <strong className="text-sage-dark">{currentMark}</strong></span>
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
        </section>

        <Link className="mt-10 inline-flex items-center gap-2 text-xs text-olive no-underline hover:text-sage-deep focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3" href="/">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to the game
        </Link>
      </main>
    </GameShell>
  )
}
