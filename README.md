# Little Wins

A React Tic-Tac-Toe game with a quick practice mode against the computer and online games to play with a friend.

## Features

- **Practice game:** Play a 3×3 game against the computer, with a round score, restart, and player-change controls.
- **Friend games:** Create an invite link and play a real-time game with another person. Friend games use Supabase anonymous sessions.
- **Component showcase:** Browse reusable game UI components at `/components`.

## Not implemented yet

- Weather-responsive visuals based on local conditions.
- Configurable board sizes; games currently use a 3×3 board.
- A persistent leaderboard or top-10 scores.
- Notification system when a friend joins
- Reset and leave game button

## Next todo

- [ ] Reset button
- [ ] Close game 
- [ ] Leaderboard

## Getting started

1. Install dependencies with `pnpm install`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. Start the development server with `pnpm dev`.
4. Open the local URL shown by the server.

Friend games also require Supabase to have anonymous sign-in enabled, the `create_game`, `join_game`, and `make_move` database functions configured, and Realtime enabled for game updates.

Do not commit API credentials.
