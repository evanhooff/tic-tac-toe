import type { PlayerMark } from '@/components/atoms/mark'
import type { GameProps } from '../_types/game'
 
export type StatusBarProps = GameProps & {
   myMark: PlayerMark | null
 }
 
 export default function StatusBar({
   status,
   myMark,
   turn,
   winner
 }: StatusBarProps) {
   return (
    <p className="my-3 mb-2.5 h-3 text-center text-xs text-stone-500" role="status" aria-live="polite">
        {(
            status === 'waiting' ? 'Waiting for your friend to join…'
            : status === 'closed' ? 'This game has been closed.'
            : status === 'forfeit' ? winner === myMark ? 'Your opponent forfeited. You won!' : 'You forfeited this match.'
            : status === 'finished' ? winner === 'draw' ? "It's a draw!"
            : winner === myMark ? 'You won!' : 'You lost.'
            : status === 'rematch' ? turn === myMark ? 'Rematch requested. Waiting for your opponent…' : 'Your opponent requested a rematch.'
            : turn === myMark ? 'Your turn' : "Opponent's turn"
        )}
    </p>
   )
 }
 