'use client';
import { useEffect, useState } from 'react';
import { supabase, ensureSession, type Game } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

export function useGame(gameId: string) {
  const [game, setGame] = useState<Game | null>(null);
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

    async function start() {
      const user = await ensureSession();
      if (cancelled) return;
      setUserId(user.id);
      await fetchGame();

      channel = supabase
        .channel(`game:${gameId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${gameId}` },
          (payload) => setGame(payload.new as Game)
        )
        // Re-fetch on (re)connect so no moves are missed
        .subscribe((status) => { if (status === 'SUBSCRIBED') fetchGame(); });
    }

    start().catch(() => setError('Could not connect'));

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);   // important: avoid leaking connections
    };
  }, [gameId]);

  return { game, userId, error };
}