# Little Wins

A React Tic-Tac-Toe game with a quick practice mode against the computer and online games to play with a friend.

## Features

- **Practice game:** Play a 3×3 game against the computer, with a round score, restart, and player-change controls.
- **Friend games:** Create an invite link and play a real-time game with another person. Friend games use Supabase anonymous sessions.
- **Match history and scoreboard:** Friend-game scores are calculated from the recorded match history.
- **Global leaderboard:** See the ten players with the most recorded wins.
- **Local weather:** Opt in to location access to show a weather icon in a game. Weather is fetched from Open-Meteo only after the user requests it, and the indicator links to the provider for attribution.
- **Component showcase:** Browse reusable game UI and variants at `/components`, including weather states, scoreboards, game messages, and game-status actions.

## Not implemented yet

- Configurable board sizes; games currently use a 3×3 board.
- Notification system when a friend joins.

## Getting started

1. Install dependencies with `pnpm install`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. In Supabase, enable anonymous sign-ins under **Authentication → Sign In / Providers**.
4. Run [`supabase/tictactoe-supabase-setup.sql`](./supabase/tictactoe-supabase-setup.sql) in the Supabase SQL Editor. It creates the tables, game functions, access policies, and Realtime publication entries for games and matches. The script is safe to rerun when applying updates to an existing project.
5. Start the development server with `pnpm dev`.
6. Open the local URL shown by the server.

## Frontend tests

Playwright end-to-end tests cover the practice-game flow and the component showcase.

1. Install the project dependencies with `pnpm install`.
2. Install the Playwright Chromium browser once with `pnpm exec playwright install chromium`.
3. Run the tests with `pnpm test:e2e`.

The Playwright configuration starts the Next.js development server automatically and uses placeholder Supabase credentials; the covered pages do not require a live Supabase project.

Do not commit API credentials.
