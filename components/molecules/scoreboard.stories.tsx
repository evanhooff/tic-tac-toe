import Scoreboard from './scoreboard'

const meta = {
  title: 'Molecules/Scoreboard',
  component: Scoreboard,
  parameters: {
    layout: 'centered',
  },
  args: {
    score: { player: 3, opponent: 2, draws: 1 },
    playerName: 'Jamie',
    opponentName: 'Computer',
  },
}

export default meta

export const ComputerGame = {}

export const FriendGame = {
  args: {
    score: { player: 4, opponent: 3, draws: 2 },
    playerName: 'Jamie',
    opponentName: 'Taylor',
  },
}

export const ScorelessGame = {
  args: {
    score: { player: 0, opponent: 0, draws: 0 },
    playerName: 'Jamie',
    opponentName: 'Taylor',
  },
}

