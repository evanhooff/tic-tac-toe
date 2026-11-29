'use client'

import { useEffect, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase, type Match } from '@/lib/supabase'

function mergeMatches(current: Match[], incoming: Match[]) {
  const matchesById = new Map(current.map((match) => [match.id, match]))
  for (const match of incoming) matchesById.set(match.id, match)

  return [...matchesById.values()].sort(
    (first, second) => first.match_number - second.match_number,
  )
}

export function useMatches(gameId: string | null) {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [realtimeError, setRealtimeError] = useState<string | null>(null)

  useEffect(() => {
    if (!gameId) {
      setMatches([])
      setLoading(false)
      setError(null)
      setRealtimeError(null)
      return
    }

    let cancelled = false
    let requestId = 0
    let channel: RealtimeChannel | undefined

    setMatches([])
    setLoading(true)
    setError(null)
    setRealtimeError(null)

    async function fetchMatches() {
      const currentRequestId = ++requestId
      try {
        const { data, error: queryError } = await supabase
          .from('matches')
          .select('*')
          .eq('game_id', gameId)
          .order('match_number', { ascending: true })

        if (cancelled || currentRequestId !== requestId) return
        if (queryError) {
          setError(queryError.message)
          setLoading(false)
          return
        }

        setMatches((current) => mergeMatches(current, (data ?? []) as Match[]))
        setError(null)
        setLoading(false)
      } catch (cause) {
        if (cancelled || currentRequestId !== requestId) return
        setError(cause instanceof Error ? cause.message : 'Could not load matches.')
        setLoading(false)
      }
    }

    channel = supabase
      .channel(`matches:${gameId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `game_id=eq.${gameId}`,
        },
        (payload) => {
          setMatches((current) =>
            mergeMatches(current, [payload.new as Match]),
          )
        },
      )
      .subscribe((status) => {
        if (cancelled) return
        if (status === 'SUBSCRIBED') {
          setRealtimeError(null)
          void fetchMatches()
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeError('Live match updates are unavailable')
        }
      })

    void fetchMatches()

    return () => {
      cancelled = true
      if (channel) void supabase.removeChannel(channel)
    }
  }, [gameId])

  return { matches, loading, error, realtimeError }
}
