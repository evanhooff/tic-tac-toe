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
        <div className="flex flex-col items-center gap-1">
          {status === 'playing' && (
            <Button
              variant="destructive"
              type="button"
              disabled={isForfeiting}
              onClick={() => void forfeitMatch()}
            >
              {isForfeiting ? 'Forfeiting…' : 'Forfeit match'}
            </Button>
          )}

          {(status === 'finished' || status === 'forfeit') && (
            <Button
              variant="default"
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
                variant="default"
                type="button"
                disabled={isRequestingRematch}
                onClick={() => void requestRematch()}
              >
                {isRequestingRematch ? 'Starting…' : 'Accept rematch'}
              </Button>
            )
          )}

          <Button
            variant="ghost"
            type="button"
            disabled={isClosing || isForfeiting}
            onClick={exitGame}
          >
            {isClosing ? 'Closing…' : 'Exit game'}
          </Button>
        </div>
   )
 }
 