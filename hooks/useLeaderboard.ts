'use client'

import { useEffect, useState } from 'react'
import { ensureSession, supabase } from '@/lib/supabase'

type GamePlayers = {
  player_x: string
  player_o: string | null
  name_x: string
  name_o: string | null
}

type MatchWithGame = {
  winner_id: string | null
  finished_at: string
  games: GamePlayers | GamePlayers[] | null
}

export type LeaderboardPlayer = {
  id: string
  name: string
  wins: number
}

type PlayerWins = LeaderboardPlayer & {
  latestWinAt: string
}

const pageSize = 500

export function useLeaderboard() {
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchLeaderboard() {
      try {
        await ensureSession()

        const winsByPlayer = new Map<string, PlayerWins>()
        let offset = 0

        while (true) {
          const { data, error: queryError } = await supabase
            .from('matches')
            .select('winner_id, finished_at, games!inner(player_x, player_o, name_x, name_o)')
            .not('winner_id', 'is', null)
            .order('finished_at', { ascending: false })
            .order('id', { ascending: true })
            .range(offset, offset + pageSize - 1)

          if (cancelled) return
          if (queryError) throw queryError

          const matches = (data ?? []) as MatchWithGame[]
          for (const match of matches) {
            const game = Array.isArray(match.games) ? match.games[0] : match.games
            if (!match.winner_id || !game) {
              throw new Error('A winning match is missing its player details.')
            }

            const name =
              match.winner_id === game.player_x
                ? game.name_x
                : match.winner_id === game.player_o
                  ? game.name_o
                  : null

            if (!name?.trim()) {
              throw new Error('A winning match has no matching player name.')
            }

            const player = winsByPlayer.get(match.winner_id)
            if (player) {
              player.wins += 1
            } else {
              winsByPlayer.set(match.winner_id, {
                id: match.winner_id,
                name: name.trim(),
                wins: 1,
                latestWinAt: match.finished_at,
              })
            }
          }

          if (matches.length < pageSize) break
          offset += pageSize
        }

        if (cancelled) return

        const leaderboard = [...winsByPlayer.values()]
          .sort((a, b) =>
            b.wins - a.wins ||
            b.latestWinAt.localeCompare(a.latestWinAt) ||
            a.name.localeCompare(b.name),
          )
          .slice(0, 10)
          .map(({ id, name, wins }) => ({ id, name, wins }))

        setPlayers(leaderboard)
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not load leaderboard.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void fetchLeaderboard()
    return () => {
      cancelled = true
    }
  }, [])

  return { players, loading, error }
}
