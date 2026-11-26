'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Button } from '@/components/atoms/button'
import Mark, { type PlayerMark } from '@/components/atoms/mark'
import BoardCell from '@/components/molecules/board-cell'
import TicTacToeBoard, { type Cell } from '@/components/organisms/tic-tac-toe-board'

export default function ComponentsPage() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [previewCell, setPreviewCell] = useState<PlayerMark | null>(null)
  const moveCount = board.filter(Boolean).length
  const currentMark: PlayerMark = moveCount % 2 === 0 ? 'X' : 'O'

  function resetBoard() {
    setBoard(Array(9).fill(null))
  }

  return (
    <main className="game-shell components-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Little Wins home">
          <span className="brand-mark"><span>×</span><span>○</span></span>
          <span>little wins<span className="brand-period">.</span></span>
        </Link>
        <nav className="topbar-actions" aria-label="Main navigation">
          <Link className="topbar-link is-active" href="/components" aria-current="page">Components</Link>
          <Link className="topbar-link" href="/">Back to game</Link>
        </nav>
      </header>

      <div className="components-content">
        <div className="components-heading">
          <p className="eyebrow">A LITTLE LOOK UNDER THE HOOD</p>
          <h1>Component library<span>.</span></h1>
          <p>Reusable pieces that make up Little Wins, from small building blocks to the complete game board.</p>
        </div>

        <section className="component-layer" aria-labelledby="atoms-heading">
          <div className="component-layer-heading">
            <span className="component-layer-number">01</span>
            <div>
              <h2 id="atoms-heading">Atoms</h2>
              <p>Small, reusable interface building blocks.</p>
            </div>
          </div>
          <div className="component-grid">
            <article className="component-card">
              <div className="component-card-heading">
                <h3>Mark</h3>
                <code>atoms/mark</code>
              </div>
              <p>The X and O symbols used to represent each player.</p>
              <div className="component-example mark-examples">
                <div><Mark value="X" /><span>X mark</span></div>
                <div><Mark value="O" /><span>O mark</span></div>
              </div>
            </article>

            <article className="component-card">
              <div className="component-card-heading">
                <h3>Button</h3>
                <code>atoms/button</code>
              </div>
              <p>A shared button primitive with variant and size options.</p>
              <div className="component-example button-examples">
                <Button>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </article>
          </div>
        </section>

        <section className="component-layer" aria-labelledby="molecules-heading">
          <div className="component-layer-heading">
            <span className="component-layer-number">02</span>
            <div>
              <h2 id="molecules-heading">Molecules</h2>
              <p>Combinations of atoms with a focused purpose.</p>
            </div>
          </div>
          <article className="component-card">
            <div className="component-card-heading">
              <h3>Board cell</h3>
              <code>molecules/board-cell</code>
            </div>
            <p>An accessible game square that displays a mark and handles a move.</p>
            <div className="component-example cell-examples">
              <div><BoardCell value={previewCell} row={1} column={1} disabled={false} onPlay={() => setPreviewCell((current) => current ? null : 'X')} /><span>Interactive</span></div>
              <div><BoardCell value="X" row={1} column={2} disabled onPlay={() => {}} /><span>X mark</span></div>
              <div><BoardCell value="O" row={1} column={3} disabled onPlay={() => {}} /><span>O mark</span></div>
              <div><BoardCell value={null} row={2} column={1} disabled onPlay={() => {}} /><span>Disabled</span></div>
            </div>
          </article>
        </section>

        <section className="component-layer" aria-labelledby="organisms-heading">
          <div className="component-layer-heading">
            <span className="component-layer-number">03</span>
            <div>
              <h2 id="organisms-heading">Organisms</h2>
              <p>Complete interface sections built from smaller components.</p>
            </div>
          </div>
          <article className="component-card organism-card">
            <div className="component-card-heading">
              <h3>Tic-tac-toe board</h3>
              <code>organisms/tic-tac-toe-board</code>
            </div>
            <p>A playable board composed of nine board cells. Take turns placing X and O.</p>
            <div className="organism-example">
              <div className="organism-example-heading">
                <span>Current turn: <strong>{currentMark}</strong></span>
                <Button variant="outline" size="sm" onClick={resetBoard}>
                  <RotateCcw aria-hidden="true" />
                  Reset
                </Button>
              </div>
              <div className="component-board-preview">
                <TicTacToeBoard
                  board={board}
                  setBoard={setBoard}
                  playerMark={currentMark}
                  disabled={moveCount === 9}
                />
              </div>
            </div>
          </article>
        </section>

        <Link className="components-back-link" href="/">
          <ArrowLeft aria-hidden="true" size={15} />
          Back to the game
        </Link>
      </div>

      <footer className="page-footer"><span>GOOD GAMES, GOOD MOODS.</span><span>MADE FOR THE MOMENT <b>✳</b></span></footer>
    </main>
  )
}
