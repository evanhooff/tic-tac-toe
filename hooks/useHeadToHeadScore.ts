'use client'

import { useEffect, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Score } from '@/components/molecules/scoreboard'
import { supabase } from '@/lib/supabase'

type FinishedGame = {
  player_x: string
  player_o: string | null
  winner: 'X' | 'O' | 'draw' | null
}

const pageSize = 500

export function useHeadToHeadScore(playerId: string | null, opponentId: string | null) {
  const [score, setScore] = useState<Score | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [realtimeError, setRealtimeError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let requestId = 0
    let channel: RealtimeChannel | undefined

    if (!playerId || !opponentId || playerId === opponentId) {
      setScore({ player: 0, opponent: 0, draws: 0 })
      setError(null)
      setRealtimeError(null)
      return
    }

    setScore(null)
    setError(null)
    setRealtimeError(null)

    async function fetchScore() {
      const currentRequestId = ++requestId
      const total: Score = { player: 0, opponent: 0, draws: 0 }

      try {
        let offset = 0

        while (true) {
          const { data, error } = await supabase
            .from('games')
            .select('player_x, player_o, winner')
            .eq('status', 'finished')
            .or(
              `and(player_x.eq.${playerId},player_o.eq.${opponentId}),and(player_x.eq.${opponentId},player_o.eq.${playerId})`,
            )
            .order('id', { ascending: true })
            .range(offset, offset + pageSize - 1)

          if (cancelled || currentRequestId !== requestId) return
          if (error) {
            setError(error.message)
            return
          }

          const games = (data ?? []) as FinishedGame[]
          for (const game of games) {
            if (game.winner === 'draw') {
              total.draws += 1
              continue
            }

            const winnerId =
              game.winner === 'X'
                ? game.player_x
                : game.winner === 'O'
                  ? game.player_o
                  : null

            if (winnerId === playerId) total.player += 1
            else if (winnerId === opponentId) total.opponent += 1
          }

          if (games.length < pageSize) break
          offset += pageSize
        }

        if (cancelled || currentRequestId !== requestId) return
        setScore(total)
        setError(null)
      } catch (cause) {
        if (cancelled || currentRequestId !== requestId) return
        setError(
          cause instanceof Error
            ? cause.message
            : 'Could not load head-to-head score',
        )
      }
    }

    const refreshScore = () => {
      void fetchScore()
    }

    channel = supabase
      .channel(`head-to-head-score:${playerId}:${opponentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'games',
          filter: `player_x=eq.${playerId}`,
        },
        refreshScore,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'games',
          filter: `player_o=eq.${playerId}`,
        },
        refreshScore,
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeError(null)
          refreshScore()
        }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeError('Live score updates are unavailable')
        }
      })

    refreshScore()

    return () => {
      cancelled = true
      if (channel) void supabase.removeChannel(channel)
    }
  }, [playerId, opponentId])

  return { score, error, realtimeError }
}
