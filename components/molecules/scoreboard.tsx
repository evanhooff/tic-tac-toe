export type Score = {
  player: number
  opponent: number
  draws: number
}

type ScoreboardProps = {
  score: Score
  playerName: string
  opponentName: string
}

export default function Scoreboard({
  score,
  playerName,
  opponentName,
}: ScoreboardProps) {
  return (
    <div className="mt-3 flex justify-between border-t border-stone-200 px-1 pb-2 pt-3 [&_div]:flex [&_div]:flex-col [&_div]:gap-1 [&_div:nth-child(2)]:text-center [&_div:last-child]:text-right [&_span]:text-xs [&_span]:uppercase [&_span]:tracking-[.08em] [&_span]:text-stone-500 [&_strong]:font-serif [&_strong]:text-lg [&_strong]:font-normal [&_strong]:text-stone-700">
      <div>
        <span>{playerName || 'PLAYER'}</span>
        <strong>{score.player}</strong>
      </div>
      <div>
        <span>DRAWS</span>
        <strong>{score.draws}</strong>
      </div>
      <div>
        <span>{opponentName || 'OPPONENT'}</span>
        <strong>{score.opponent}</strong>
      </div>
    </div>
  )
}
