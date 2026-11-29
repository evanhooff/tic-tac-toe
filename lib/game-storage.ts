export const ACTIVE_GAME_ID_KEY = 'ttt-active-game-id'
export const PLAYER_NAME_KEY = 'ttt-name'

export function clearGameStorage(gameId: string) {
  if (localStorage.getItem(ACTIVE_GAME_ID_KEY) !== gameId) return

  localStorage.removeItem(ACTIVE_GAME_ID_KEY)
  localStorage.removeItem(PLAYER_NAME_KEY)
}
