import type { PlayerMark } from '@/components/atoms/mark'
import type { GameStatus } from '@/hooks/useGame'
 
 export type GameProps = {
    status: GameStatus
    turn: PlayerMark | null
    winner: PlayerMark | 'draw' | null
 }