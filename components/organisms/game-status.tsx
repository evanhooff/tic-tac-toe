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
              <>
                <Button
                  variant="destructive"
                  type="button"
                  disabled={isClosing}
                  onClick={exitGame}
                >
                  {isClosing ? 'Closing…' : 'Cancel rematch'}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="default"
                  type="button"
                  disabled={isRequestingRematch || isClosing}
                  onClick={() => void requestRematch()}
                >
                  {isRequestingRematch ? 'Starting…' : 'Accept rematch'}
                </Button>
                <Button
                  variant="destructive"
                  type="button"
                  disabled={isClosing}
                  onClick={exitGame}
                >
                  {isClosing ? 'Closing…' : 'Deny rematch'}
                </Button>
              </>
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
 