'use client'

import { useState } from 'react'
import LoginForm from './login-form'
import PracticeGame from './practice-game'
import { useGame } from '@/hooks/useGame'

export default function GameContainer() {
  const [name, setName] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [gameIsLoading, setGameIsLoading] = useState(false)
  const { createFriendGame } = useGame('')

  function startGame() {
    const cleanName = name.trim()
    if (!cleanName) return
    setPlayerName(cleanName)
  }

  async function startFriendGame() {
    setGameIsLoading(true)
    try {
      await createFriendGame(name)
    } finally {
      setGameIsLoading(false)
    }
  }

  function changePlayer() {
    setPlayerName('')
    setName('')
  }

  return !playerName ? (
    <section className="min-h-128 w-full max-w-md flex-none overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-xl max-md:mx-auto max-md:min-h-0" aria-label="Tic tac toe game">
      <LoginForm
        name={name}
        setName={setName}
        startGame={startGame}
        startFriendGame={startFriendGame}
        isLoading={gameIsLoading}
      />
    </section>
  ) : (
    <PracticeGame playerName={playerName} onChangePlayer={changePlayer} />
  )
}
