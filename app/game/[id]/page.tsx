'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useGame } from '@/hooks/useGame';

export default function GamePage() {
  const { id } = useParams<{ id: string }>();
  const { game, userId, error } = useGame(id);
  const [name, setName] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('ttt-name') ?? '' : '')
  );
  const [msg, setMsg] = useState<string | null>(null);

  if (error) return <p>{error}</p>;
  if (!game || !userId) return <p>Loading…</p>;

  const myMark = userId === game.player_x ? 'X' : userId === game.player_o ? 'O' : null;

  async function join() {
    const { error } = await supabase.rpc('join_game', { p_game_id: id, p_name: name });
    if (error) setMsg(error.message);
    else localStorage.setItem('ttt-name', name);
  }

  async function play(cell: number) {
    setMsg(null);
    const { error } = await supabase.rpc('make_move', { p_game_id: id, p_cell: cell });
    if (error) setMsg(error.message);
  }

  // Visitor opening the shared link
  if (!myMark) {
    if (game.status !== 'waiting') return <p>This game is already full.</p>;
    return (
      <div>
        <p>{game.name_x} invited you to play!</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <button onClick={join} disabled={!name.trim()}>Join game</button>
        {msg && <p>{msg}</p>}
      </div>
    );
  }

  const isMyTurn = game.status === 'playing' && game.turn === myMark;
  let status = '';
  if (game.status === 'waiting') status = 'Waiting for your friend to join…';
  else if (game.status === 'finished')
    status = game.winner === 'draw' ? "It's a draw!" : game.winner === myMark ? 'You won! 🎉' : 'You lost.';
  else status = isMyTurn ? 'Your turn' : "Opponent's turn";

  return (
    <div>
      <p>{game.name_x} (X) vs {game.name_o ?? '…'} (O)</p>
      <p>You are {myMark}. {status}</p>

      {game.status === 'waiting' && (
        <div>
          <input readOnly value={typeof window !== 'undefined' ? window.location.href : ''} />
          <button onClick={() => navigator.clipboard.writeText(window.location.href)}>
            Copy link
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 80px)', gap: 4 }}>
        {game.board.split('').map((c, i) => (
          <button
            key={i}
            style={{ height: 80, fontSize: 32 }}
            disabled={!isMyTurn || c !== '-'}
            onClick={() => play(i)}
          >
            {c === '-' ? '' : c}
          </button>
        ))}
      </div>
      {msg && <p>{msg}</p>}
    </div>
  );
}