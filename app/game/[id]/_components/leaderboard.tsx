'use client'

import { useLeaderboard } from '@/hooks/useLeaderboard'

export default function LeaderBoard() {
  const { players, loading, error } = useLeaderboard()

  return (
    <section className="max-w-md pb-0.5 md:flex-1 max-md:max-w-none">
      <p className="mb-3.5 flex items-center gap-2 text-xs font-bold tracking-[.17em] text-emerald-700">
        GLOBAL LEADERBOARD
      </p>
      <h1 className="m-0 font-serif text-4xl leading-tight tracking-tighter text-stone-800 md:text-5xl xl:text-6xl">
        Top <span className="italic text-emerald-500">players.</span>
      </h1>

      {loading ? (
        <p className="my-6 text-sm text-stone-500" role="status">Loading leaderboard…</p>
      ) : error ? (
        <p className="my-6 text-sm text-red-700" role="alert">
          Could not load leaderboard: {error}
        </p>
      ) : players.length === 0 ? (
        <p className="my-6 text-sm text-stone-500">
          No wins recorded yet. Play a match to claim the top spot.
        </p>
      ) : (
        <ol className="mt-6 max-w-sm divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-card">
          {players.map((player, index) => (
            <li key={player.id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-6 flex-none text-xs font-bold text-emerald-700">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-stone-800">
                {player.name}
              </span>
              <span className="flex-none text-xs text-stone-500">
                {player.wins} {player.wins === 1 ? 'win' : 'wins'}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
