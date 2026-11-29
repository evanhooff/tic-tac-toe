// The anonymous session is stored by Supabase in the browser (localStorage), which is how a player keeps their identity after a refresh.

import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Reuses the stored session, or creates an anonymous one
export async function ensureSession() {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  if (data.session) {
    const { data: verified, error: verificationError } = await supabase.auth.getUser();
    if (!verificationError && verified.user) return verified.user;

    if (!verificationError) {
      throw new Error('Supabase did not verify the current user session.');
    }
    if (verificationError.status !== 401) {
      throw verificationError;
    }

    const { data: refreshed, error: refreshError } =
      await supabase.auth.refreshSession(data.session);
    if (!refreshError && refreshed.user) return refreshed.user;

    if (refreshError && refreshError.status !== 400 && refreshError.status !== 401) {
      throw refreshError;
    }

    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
    if (signOutError) throw signOutError;
  }

  const { data: anon, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!anon.user || !anon.session) {
    throw new Error('Anonymous sign-in did not return a valid session.');
  }
  return anon.user;
}

export type Game = {
  id: string;
  board: string;
  turn: 'X' | 'O';   // while status is 'rematch', this holds who asked for the rematch
  status: 'waiting' | 'playing' | 'finished' | 'forfeit' | 'rematch' | 'closed';
  winner: 'X' | 'O' | 'draw' | null;
  player_x: string;
  player_o: string | null;
  name_x: string;
  name_o: string | null;
};

export type Match = {
  id: string;
  game_id: string;
  match_number: number;
  winner: 'X' | 'O' | 'draw';
  winner_id: string | null;
  result_reason: 'win' | 'draw' | 'forfeit';
  final_board: string;
};