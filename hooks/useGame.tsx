'use client';
import { useEffect, useState } from 'react';
import { supabase, ensureSession, type Game, type Match } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

export function useGame(gameId: string) {
  const [game, setGame] = useState<Game | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let channel: RealtimeChannel | undefined;
    let cancelled = false;

    async function fetchGame() {
      const { data, error } = await supabase
        .from('games').select('*').eq('id', gameId).single();
      if (cancelled) return;
      if (error) setError('Game not found');
      else setGame(data as Game);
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

  return { game, matches, userId, error };
}