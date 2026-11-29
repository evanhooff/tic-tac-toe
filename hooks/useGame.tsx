'use client';
import { useEffect, useState } from 'react';
import { supabase, ensureSession, type Game, type Match } from '@/lib/supabase';
import { ACTIVE_GAME_ID_KEY, PLAYER_NAME_KEY, clearGameStorage } from '@/lib/game-storage'
import type { RealtimeChannel } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation'

export type GameStatus = 'waiting' | 'playing' | 'finished' | 'forfeit' | 'rematch' | 'closed';

export function useGame(gameId: string) {
  const [game, setGame] = useState<Game | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<GameStatus | null>(null);
  
  const router = useRouter()

  useEffect(() => {
    if (!gameId) return

    let channel: RealtimeChannel | undefined;
    let cancelled = false;

    async function fetchGame() {
      const { data, error } = await supabase
        .from('games').select('*').eq('id', gameId).single();
      if (cancelled) return;
      if (error) setError('Game not found');
      else {
        const fetchedGame = data as Game;
        setGame(fetchedGame);
        setStatus(fetchedGame.status);
      }
    }

    async function fetchMatches() {
      const { data } = await supabase
        .from('matches').select('*').eq('game_id', gameId).order('match_number');
      if (!cancelled && data) setMatches(data as Match[]);
    }

    async function start() {
      const user = await ensureSession();
      if (cancelled) return;
      setUserId(user.id);

      channel = supabase
        .channel(`game:${gameId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${gameId}` },
          (payload) => {
            const updated = payload.new as Game;
            setGame(updated);
            setStatus(updated.status);
            if (updated.status === 'closed') clearGameStorage(gameId)
            // A round just ended: its matches row was written in the same transaction
            if (updated.status === 'finished' || updated.status === 'forfeit') fetchMatches();
          }
        )
        // Re-fetch on (re)connect so nothing is missed
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') { fetchGame(); fetchMatches(); }
        });
    }


    start().catch(() => setError('Could not connect'));

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [gameId]);

  useEffect(() => {
    if (status === 'closed') clearGameStorage(gameId)
  }, [gameId, status])
  
  async function createFriendGame(name: string) {
    try {
      await ensureSession()
      const { data, error } = await supabase.rpc('create_game', { p_name: name })
      if (error) throw error
      localStorage.setItem(PLAYER_NAME_KEY, name)
      localStorage.setItem(ACTIVE_GAME_ID_KEY, String(data))
      
      router.push(`/game/${data}`)
    } catch (e: any) {
      setError(e.message ?? 'Could not create game')
    } 
  }

  async function join(name: string) {
    setError(null)

    try {
      await ensureSession()
      const { error } = await supabase.rpc('join_game', {
        p_game_id: gameId,
        p_name: name.trim(),
      })

      if (error) {
        setError(error.message)
      } else {
        localStorage.setItem(PLAYER_NAME_KEY, name.trim())
        localStorage.setItem(ACTIVE_GAME_ID_KEY, gameId)
        setStatus('playing')
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not authenticate or join the game.',
      )
    }
  }
  async function play(cell: number): Promise<string | null> {
    setError(null)
    try {
      const { error } = await supabase.rpc('make_move', {
        p_game_id: gameId,
        p_cell: cell,
      })
      return error?.message ?? null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Could not make a move.'
    }
  }
  async function requestRematch() {
    setError(null)

    try {
      const { error } = await supabase.rpc('request_rematch', {
        p_game_id: gameId,
      })
      if (error) setError(error.message)
      else setStatus('rematch')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not request a rematch.')
    }
  }
  async function acceptRematch() {
    try {
      await requestRematch()
      setStatus('rematch')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not accept the rematch.')
    }
  }
  async function forfeitMatch() {
    setError(null)
    try {
      const { error } = await supabase.rpc('forfeit', {
        p_game_id: gameId,
      })
      if (error) setError(error.message)
      else setStatus('forfeit')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not forfeit the match.')
    }
  }

  async function closeGame(): Promise<string | null> {
    try {
      const { error } = await supabase.rpc('close_game', {
        p_game_id: gameId,
      })
      if (error) return error.message

      clearGameStorage(gameId)
      setStatus('closed')
      return null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Could not close the game.'
    }
  }

  return { game, matches, userId, error, createFriendGame, join, play, requestRematch, acceptRematch, forfeitMatch, closeGame, status };
}