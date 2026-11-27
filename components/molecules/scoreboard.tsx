export type Score = {
  player: number
  opponent: number
  draws: number
}

export type ScoreboardProps = {
  player: { name: string; score: Score['player'] }
  opponent: { name: string; score: Score['opponent'] }
  draws: Score['draws']
}

export function mapScoreToScoreboardProps(
  score: Score,
  playerName: string,
  opponentName: string,
): ScoreboardProps {
  return {
    player: { name: playerName, score: score.player },
    opponent: { name: opponentName, score: score.opponent },
    draws: score.draws,
  }
}

export default function Scoreboard(score: ScoreboardProps) {
	return (
        <div className="mt-3 flex justify-between border-t border-stone-200 px-1 pb-2 pt-3 [&_div]:flex [&_div]:flex-col [&_div]:gap-1 [&_div:nth-child(2)]:text-center [&_div:last-child]:text-right [&_span]:text-xs [&_span]:uppercase [&_span]:tracking-[.08em] [&_span]:text-stone-500 [&_strong]:font-serif [&_strong]:text-lg [&_strong]:font-normal [&_strong]:text-stone-700">
            <div>
                <span>{score.player.name || "PLAYER"}</span>
                <strong>{score.player.score || 0}</strong>
            </div>
            <div>
                <span>DRAWS</span>
                <strong>{score.draws || 0}</strong>
            </div>
            <div>
                <span>{score.opponent.name || "OPPONENT"}</span>
                <strong>{score.opponent.score || 0}</strong>
            </div>
        </div>
	);
}
