// The anonymous session is stored by Supabase in the browser (localStorage), which is how a player keeps their identity after a refresh.

import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Reuses the stored session, or creates an anonymous one
export async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user;
  const { data: anon, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return anon.user!;
}

export type Game = {
  id: string; board: string; turn: 'X' | 'O';
  status: 'waiting' | 'playing' | 'finished';
  winner: 'X' | 'O' | 'draw' | null;
  player_x: string; player_o: string | null;
  name_x: string; name_o: string | null;
};