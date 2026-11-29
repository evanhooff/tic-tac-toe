// loadtest/bots.mjs
//
// Simulates many PAIRS of players using the real Supabase backend: anonymous
// sign-in, create/join a game, realtime updates, random valid moves, rematches.
// No browsers are involved, so one machine can simulate thousands of players.
//
// SETUP
//   npm install @supabase/supabase-js        (Node 18+)
//
// RUN (against a STAGING project, never production):
//   SUPABASE_URL=https://xxxx.supabase.co \
//   SUPABASE_ANON_KEY=... \
//   CONFIRM_STAGING=yes \
//   PAIRS=50 ROUNDS=3 RAMP_MS=250 \
//   node loadtest/bots.mjs
//
// Options (env):
//   PAIRS       number of games running at once (players = 2 x PAIRS)  default 10
//   ROUNDS      rounds (rematches) each pair plays                     default 3
//   RAMP_MS     delay between starting pairs, to ramp up gradually     default 250
//   THINK_MIN / THINK_MAX   "thinking time" per move in ms             default 300 / 1200
//
// BEFORE YOU RUN
//   * Anonymous sign-ins are rate limited per IP address (default 30 per hour).
//     A load test from one machine uses 2 per pair, so raise
//     Authentication -> Rate Limits on the STAGING project first.
//   * Check your plan's Realtime connection limit; each bot holds 1 connection.
//   * If you enabled CAPTCHA for sign-ins, bots cannot pass it. Disable it on staging.

import { createClient } from '@supabase/supabase-js';
import { performance } from 'node:perf_hooks';

const URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;
if (!URL || !KEY) {
  console.error('Set SUPABASE_URL and SUPABASE_ANON_KEY');
  process.exit(1);
}
if (process.env.CONFIRM_STAGING !== 'yes') {
  console.error('Refusing to run: set CONFIRM_STAGING=yes to confirm this is NOT production.');
  process.exit(1);
}

const PAIRS = Number(process.env.PAIRS ?? 10);
const ROUNDS = Number(process.env.ROUNDS ?? 3);
const RAMP_MS = Number(process.env.RAMP_MS ?? 250);
const THINK_MIN = Number(process.env.THINK_MIN ?? 300);
const THINK_MAX = Number(process.env.THINK_MAX ?? 1200);

const stats = {
  rpcMs: [],        // how long each RPC call took (make_move, rematch, ...)
  deliveryMs: [],   // make_move call -> opponent's client notified via realtime
  rounds: 0,
  pairsDone: 0,
  pairsFailed: 0,
  errors: new Map(),
};

const addError = (key) => stats.errors.set(key, (stats.errors.get(key) ?? 0) + 1);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

// persistSession:false keeps every bot's identity separate and in memory only
const mkClient = () =>
  createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

async function timedRpc(client, fn, args) {
  const t0 = performance.now();
  const { error } = await client.rpc(fn, args);
  stats.rpcMs.push(performance.now() - t0);
  if (error) addError(`${fn}: ${error.message}`);
  return { error };
}

function subscribe(client, gameId, onUpdate) {
  return new Promise((resolve, reject) => {
    const channel = client
      .channel(`game:${gameId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${gameId}` },
        (payload) => onUpdate(payload.new)
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') resolve(channel);
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          reject(new Error(`realtime ${status}`));
        }
      });
  });
}

async function runPair(i) {
  const A = mkClient(); // player X (creates the game)
  const B = mkClient(); // player O (joins)

  try {
    for (const c of [A, B]) {
      const { error } = await c.auth.signInAnonymously();
      if (error) throw new Error(`sign-in: ${error.message}`);
    }

    const { data: gameId, error: createErr } = await A.rpc('create_game', { p_name: `botA-${i}` });
    if (createErr) throw new Error(`create_game: ${createErr.message}`);

    const pair = { lastMoveAt: null, rounds: 0, epoch: 0 };
    let finish;
    const done = new Promise((r) => (finish = r));

    const makeHandler = (mark, client) => async (g) => {
      try {
        if (g.status === 'playing' && g.turn === mark) {
          // Opponent's move just reached us: measure move -> notification time
          if (pair.lastMoveAt) {
            stats.deliveryMs.push(performance.now() - pair.lastMoveAt);
            pair.lastMoveAt = null;
          }
          const epoch = pair.epoch;
          await sleep(rand(THINK_MIN, THINK_MAX));
          // The winning move produces an intermediate update (turn already flipped)
          // before the "finished" update. If the round ended while we were
          // "thinking", skip this stale move.
          if (pair.epoch !== epoch) return;

          const free = [...g.board].flatMap((c, idx) => (c === '-' ? [idx] : []));
          if (free.length === 0) return;
          const cell = free[Math.floor(Math.random() * free.length)];
          pair.lastMoveAt = performance.now();
          await timedRpc(client, 'make_move', { p_game_id: gameId, p_cell: cell });
        } else if (g.status === 'finished' || g.status === 'forfeit') {
          pair.epoch++;
          pair.lastMoveAt = null;
          if (mark === 'X') {
            pair.rounds++;
            stats.rounds++;
            if (pair.rounds >= ROUNDS) finish();
            else {
              await sleep(rand(100, 400));
              await timedRpc(A, 'request_rematch', { p_game_id: gameId });
            }
          }
        } else if (g.status === 'rematch' && g.turn !== mark) {
          await sleep(rand(100, 400));
          await timedRpc(client, 'request_rematch', { p_game_id: gameId });
        }
      } catch (e) {
        addError(`handler: ${e.message}`);
      }
    };

    // Both must be subscribed BEFORE B joins, or the first update could be missed
    await subscribe(A, gameId, makeHandler('X', A));
    await subscribe(B, gameId, makeHandler('O', B));

    const { error: joinErr } = await B.rpc('join_game', { p_game_id: gameId, p_name: `botB-${i}` });
    if (joinErr) throw new Error(`join_game: ${joinErr.message}`);

    const timeoutMs = ROUNDS * 90_000;
    await Promise.race([
      done,
      new Promise((_, rej) => setTimeout(() => rej(new Error('pair timed out')), timeoutMs)),
    ]);
    stats.pairsDone++;
  } catch (e) {
    stats.pairsFailed++;
    addError(`pair: ${e.message}`);
  } finally {
    await Promise.allSettled([A.removeAllChannels(), B.removeAllChannels()]);
  }
}

const pct = (arr, p) => {
  if (!arr.length) return 'n/a';
  const s = [...arr].sort((x, y) => x - y);
  return `${Math.round(s[Math.min(s.length - 1, Math.floor(s.length * p))])} ms`;
};

// ---- main -------------------------------------------------------------------
console.log(`Starting ${PAIRS} pairs (${PAIRS * 2} players), ${ROUNDS} rounds each, ramp ${RAMP_MS} ms`);
const t0 = performance.now();

const progress = setInterval(() => {
  const finished = stats.pairsDone + stats.pairsFailed;
  console.log(
    `[${Math.round((performance.now() - t0) / 1000)}s] pairs finished ${finished}/${PAIRS}` +
      ` | rounds played ${stats.rounds} | failed ${stats.pairsFailed}`
  );
}, 5000);

const running = [];
for (let i = 0; i < PAIRS; i++) {
  running.push(runPair(i));
  await sleep(RAMP_MS);
}
await Promise.all(running);
clearInterval(progress);

console.log('\n===== RESULT =====');
console.log(`Duration:            ${Math.round((performance.now() - t0) / 1000)} s`);
console.log(`Peak connections:    ~${PAIRS * 2}`);
console.log(`Pairs ok / failed:   ${stats.pairsDone} / ${stats.pairsFailed}`);
console.log(`Rounds completed:    ${stats.rounds}`);
console.log(`RPC calls:           ${stats.rpcMs.length}`);
console.log(`RPC latency          p50 ${pct(stats.rpcMs, 0.5)} | p95 ${pct(stats.rpcMs, 0.95)} | p99 ${pct(stats.rpcMs, 0.99)}`);
console.log(`Move -> opponent     p50 ${pct(stats.deliveryMs, 0.5)} | p95 ${pct(stats.deliveryMs, 0.95)} | p99 ${pct(stats.deliveryMs, 0.99)}`);
if (stats.errors.size) {
  console.log('Errors:');
  for (const [k, v] of [...stats.errors].sort((a, b) => b[1] - a[1])) console.log(`  ${v} x ${k}`);
} else {
  console.log('Errors:              none');
}
process.exit(stats.pairsFailed ? 1 : 0);