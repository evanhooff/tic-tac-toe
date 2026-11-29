-- =============================================================================
-- Tic Tac Toe PvP: Supabase database setup
-- =============================================================================
-- How to use: open the Supabase dashboard -> SQL Editor -> paste this whole
-- file -> Run. It is safe to run more than once.
--
-- Prerequisite: enable anonymous sign-ins under
--   Authentication -> Sign In / Providers -> "Allow anonymous sign-ins".
--
-- Design:
--   * games   = one row per private game: players, names and the CURRENT round
--               (board, turn, status, winner).
--   * matches = history: one row written each time a round ends.
--   * The score is NOT stored; it is counted from matches.
--   * Clients can only READ tables. All writes go through the functions below,
--     which enforce the game rules (security definer + Row Level Security).
--
-- games.status values:
--   waiting  : created, waiting for the second player
--   playing  : a round is in progress
--   finished : round ended by a win or a draw
--   forfeit  : round ended because a player forfeited (winner = opponent)
--   rematch  : a player asked for a rematch; the requester's mark is kept in
--              games.turn until the opponent accepts
--   closed   : a player closed the game; it can no longer be played
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.games (
  id uuid not null default gen_random_uuid(),
  board text not null default '---------',      -- 9 chars: '-', 'X' or 'O'
  turn text not null default 'X',               -- whose turn; requester during 'rematch'
  status text not null default 'waiting',
  winner text null,                             -- 'X' | 'O' | 'draw' for the current round
  player_x uuid not null,
  player_o uuid null,
  name_x text not null,
  name_o text null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint games_pkey primary key (id)
) tablespace pg_default;

-- Allowed status values. Dropped and re-added so the script can be re-run,
-- and so an existing games table gets the two newer statuses.
alter table public.games drop constraint if exists games_status_check;
alter table public.games
  add constraint games_status_check
  check (status in ('waiting', 'playing', 'finished', 'forfeit', 'rematch', 'closed'));

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  match_number int not null,
  winner text not null check (winner in ('X', 'O', 'draw')),
  winner_id uuid,                                -- the player who won; null on a draw
  result_reason text not null check (result_reason in ('win', 'draw', 'forfeit')),
  final_board text not null,
  finished_at timestamptz not null default now(),
  unique (game_id, match_number)
);

-- Speeds up loading the history of a game
create index if not exists matches_game_id_idx on public.matches (game_id, match_number);


-- -----------------------------------------------------------------------------
-- 2. Row Level Security: clients can read, but never write directly
-- -----------------------------------------------------------------------------
-- Games are found by their random UUID (the shared link), so reading is open
-- to any signed-in (including anonymous) user. There are deliberately NO
-- insert/update/delete policies: every change goes through the functions below.

alter table public.games enable row level security;
alter table public.matches enable row level security;

drop policy if exists "read games" on public.games;
create policy "read games" on public.games
  for select to authenticated using (true);

drop policy if exists "read matches" on public.matches;
create policy "read matches" on public.matches
  for select to authenticated using (true);


-- -----------------------------------------------------------------------------
-- 3. Realtime: stream changes on games to subscribed browsers
-- -----------------------------------------------------------------------------

do $$ begin
  alter publication supabase_realtime add table public.games;
exception when duplicate_object then null;   -- already added
end $$;

do $$ begin
  alter publication supabase_realtime add table public.matches;
exception when duplicate_object then null;   -- already added
end $$;


-- -----------------------------------------------------------------------------
-- 4. Functions (the game rules)
-- -----------------------------------------------------------------------------

-- create_game: player 1 creates a game and gets its id (used in the share link)
create or replace function public.create_game(p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name is required'; end if;

  insert into games (player_x, name_x)
  values (auth.uid(), left(trim(p_name), 20))
  returning id into new_id;

  return new_id;
end $$;

-- join_game: player 2 opens the share link and joins; the game starts
create or replace function public.join_game(p_game_id uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare g games;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name is required'; end if;

  select * into g from games where id = p_game_id for update;
  if not found then raise exception 'game not found'; end if;
  if g.status <> 'waiting' then raise exception 'game is not open'; end if;
  if g.player_o is not null then raise exception 'game is full'; end if;
  if g.player_x = auth.uid() then raise exception 'you created this game'; end if;

  update games set
    player_o = auth.uid(),
    name_o = left(trim(p_name), 20),
    status = 'playing',
    updated_at = now()
  where id = p_game_id;
end $$;

-- close_game: either player can close the game for both participants
create or replace function public.close_game(p_game_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g games;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;

  select * into g from games where id = p_game_id for update;
  if not found then raise exception 'game not found'; end if;
  if auth.uid() is distinct from g.player_x
     and auth.uid() is distinct from g.player_o then
    raise exception 'you are not a player in this game';
  end if;

  if g.status <> 'closed' then
    update games set status = 'closed', updated_at = now()
    where id = p_game_id;
  end if;
end $$;

-- _finish_match (internal): records a finished round in matches and sets the
-- game's status. Used by make_move and forfeit so a round is always recorded
-- the same way. Not callable by clients (see the revoke below).
create or replace function public._finish_match(p_game_id uuid, p_result text, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare g games;
begin
  select * into g from games where id = p_game_id;

  insert into matches (game_id, match_number, winner, winner_id, result_reason, final_board)
  values (
    p_game_id,
    (select coalesce(max(match_number), 0) + 1 from matches where game_id = p_game_id),
    p_result,
    case p_result when 'X' then g.player_x when 'O' then g.player_o else null end,
    p_reason,
    g.board
  );

  update games set
    status = case when p_reason = 'forfeit' then 'forfeit' else 'finished' end,
    winner = p_result,
    updated_at = now()
  where id = p_game_id;
end $$;

-- make_move: validates and applies a move; detects a win or draw
create or replace function public.make_move(p_game_id uuid, p_cell int)
returns void language plpgsql security definer set search_path = public as $$
declare
  g games;
  mark text;
  new_board text;
  result text := null;
  lines int[][] := array[[1,2,3],[4,5,6],[7,8,9],[1,4,7],[2,5,8],[3,6,9],[1,5,9],[3,5,7]];
  i int;
begin
  -- Lock the game row: serialises all moves for this game
  select * into g from games where id = p_game_id for update;
  if not found then raise exception 'game not found'; end if;
  if g.status <> 'playing' then raise exception 'game is not active'; end if;
  if p_cell < 0 or p_cell > 8 then raise exception 'invalid cell'; end if;

  if auth.uid() = g.player_x then mark := 'X';
  elsif auth.uid() = g.player_o then mark := 'O';
  else raise exception 'you are not a player in this game'; end if;

  if mark <> g.turn then raise exception 'not your turn'; end if;
  if substr(g.board, p_cell + 1, 1) <> '-' then raise exception 'cell already taken'; end if;

  new_board := overlay(g.board placing mark from p_cell + 1 for 1);

  for i in 1..8 loop
    if substr(new_board, lines[i][1], 1) = mark
       and substr(new_board, lines[i][2], 1) = mark
       and substr(new_board, lines[i][3], 1) = mark then
      result := mark;
    end if;
  end loop;
  if result is null and position('-' in new_board) = 0 then result := 'draw'; end if;

  update games set
    board = new_board,
    turn = case when mark = 'X' then 'O' else 'X' end,
    updated_at = now()
  where id = p_game_id;

  if result is not null then
    perform public._finish_match(
      p_game_id, result, case when result = 'draw' then 'draw' else 'win' end
    );
  end if;
end $$;

-- forfeit: the caller gives up the current round; the opponent gets the point
create or replace function public.forfeit(p_game_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g games; winning_mark text;
begin
  select * into g from games where id = p_game_id for update;
  if not found then raise exception 'game not found'; end if;
  if g.status <> 'playing' then raise exception 'game is not active'; end if;

  if auth.uid() = g.player_x then winning_mark := 'O';
  elsif auth.uid() = g.player_o then winning_mark := 'X';
  else raise exception 'you are not a player in this game'; end if;

  perform public._finish_match(p_game_id, winning_mark, 'forfeit');
end $$;

-- request_rematch: used both to ask for a rematch and to accept one
--   finished/forfeit -> rematch : first request (requester's mark stored in turn)
--   rematch          -> playing : the OTHER player accepts; the next round starts
create or replace function public.request_rematch(p_game_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g games; mark text; next_number int;
begin
  select * into g from games where id = p_game_id for update;
  if not found then raise exception 'game not found'; end if;

  if auth.uid() = g.player_x then mark := 'X';
  elsif auth.uid() = g.player_o then mark := 'O';
  else raise exception 'you are not a player in this game'; end if;

  if g.status in ('finished', 'forfeit') then
    update games set status = 'rematch', turn = mark, updated_at = now()
    where id = p_game_id;

  elsif g.status = 'rematch' then
    if g.turn = mark then raise exception 'you already asked for a rematch'; end if;

    next_number := (select count(*) from matches where game_id = p_game_id) + 1;
    update games set
      board = '---------',
      -- the starting player alternates: X starts odd rounds, O starts even ones
      turn = case when next_number % 2 = 1 then 'X' else 'O' end,
      winner = null,
      status = 'playing',
      updated_at = now()
    where id = p_game_id;

  else
    raise exception 'current match is not finished';
  end if;
end $$;


-- -----------------------------------------------------------------------------
-- 5. Permissions on the functions
-- -----------------------------------------------------------------------------
-- Player-facing functions: signed-in users only (anonymous sign-ins count as
-- 'authenticated'; the 'anon' role is for visitors with no session at all).
-- The internal helper: nobody.

revoke execute on function public.create_game(text)        from public, anon;
revoke execute on function public.join_game(uuid, text)    from public, anon;
revoke execute on function public.close_game(uuid)         from public, anon;
revoke execute on function public.make_move(uuid, int)     from public, anon;
revoke execute on function public.forfeit(uuid)            from public, anon;
revoke execute on function public.request_rematch(uuid)    from public, anon;

grant execute on function public.create_game(text)         to authenticated;
grant execute on function public.join_game(uuid, text)     to authenticated;
grant execute on function public.close_game(uuid)          to authenticated;
grant execute on function public.make_move(uuid, int)      to authenticated;
grant execute on function public.forfeit(uuid)             to authenticated;
grant execute on function public.request_rematch(uuid)     to authenticated;

revoke execute on function public._finish_match(uuid, text, text)
  from public, anon, authenticated;


-- -----------------------------------------------------------------------------
-- 6. Verify (optional): should list the seven functions and two tables
-- -----------------------------------------------------------------------------
-- select routine_name from information_schema.routines
--   where routine_schema = 'public'
--     and routine_name in ('create_game','join_game','close_game','make_move','forfeit',
--                          'request_rematch','_finish_match');
-- select table_name from information_schema.tables
--   where table_schema = 'public' and table_name in ('games','matches');


-- -----------------------------------------------------------------------------
-- 7. Reset (DEVELOPMENT ONLY, deletes all games and history!)
-- -----------------------------------------------------------------------------
-- drop table if exists public.matches cascade;
-- drop table if exists public.games cascade;
-- drop function if exists public.create_game(text);
-- drop function if exists public.join_game(uuid, text);
-- drop function if exists public.close_game(uuid);
-- drop function if exists public.make_move(uuid, int);
-- drop function if exists public.forfeit(uuid);
-- drop function if exists public.request_rematch(uuid);
-- drop function if exists public._finish_match(uuid, text, text);
