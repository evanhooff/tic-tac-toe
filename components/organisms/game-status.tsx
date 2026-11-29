import type { PlayerMark } from '@/components/atoms/mark'
import type { GameProps } from '../_types/game'
import { Button } from '../atoms/button'
 
export type GameStatusProps = GameProps & {
   myMark: PlayerMark | null,
    isRequestingRematch: boolean,
    isForfeiting: boolean,
    requestRematch: () => void,
    forfeitMatch: () => void,
    exitGame: () => void,
    isClosing: boolean
 }
  
 export default function GameStatus({
    status,
    myMark,
    turn,
    isRequestingRematch,
    isForfeiting,
    requestRematch,
    forfeitMatch,
    exitGame,
    isClosing,
 }: GameStatusProps) {
    

   return (
        <>
          {status === 'playing' && (
            <Button
              className="mx-auto mt-1 block cursor-pointer border-0 bg-transparent px-2 py-1 text-xs text-stone-500 hover:text-red-700 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3"
              type="button"
              disabled={isForfeiting}
              onClick={() => void forfeitMatch()}
            >
              {isForfeiting ? 'Forfeiting…' : 'Forfeit match'}
            </Button>
          )}

          {(status === 'finished' || status === 'forfeit') && (
            <Button
              className="mx-auto mt-1 flex cursor-pointer items-center justify-center gap-2"
              type="button"
              disabled={isRequestingRematch}
              onClick={() => void requestRematch()}
            >
              {isRequestingRematch ? 'Requesting…' : 'Rematch'}
            </Button>
          )}

          {status === 'rematch' && (
            turn === myMark ? (
              <p className="my-2 text-center text-xs text-stone-500" role="status">
                Rematch requested. Waiting for your opponent to accept.
              </p>
            ) : (
              <Button
                className="mx-auto mt-1 flex cursor-pointer items-center justify-center gap-2"
                type="button"
                disabled={isRequestingRematch}
                onClick={() => void requestRematch()}
              >
                {isRequestingRematch ? 'Starting…' : 'Accept rematch'}
              </Button>
            )
          )}

          <Button
            className="mx-auto mt-1 block cursor-pointer border-0 bg-transparent px-2 py-1 text-xs text-stone-500 hover:text-stone-800 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3"
            type="button"
            disabled={isClosing || isForfeiting}
            onClick={exitGame}
          >
            {isClosing ? 'Closing…' : 'Exit game'}
          </Button>
        </>
   )
 }
 