import Scoreboard from './scoreboard'

const meta = {
  title: 'Molecules/Scoreboard',
  component: Scoreboard,
  parameters: {
    layout: 'centered',
  },
  args: {
    player: { name: 'Jamie', score: 3 },
    opponent: { name: 'Computer', score: 2 },
    draws: 1,
  },
}

export default meta

export const ComputerGame = {}

export const FriendGame = {
  args: {
    player: { name: 'Jamie', score: 4 },
    opponent: { name: 'Taylor', score: 3 },
    draws: 2,
  },
}

export const ScorelessGame = {
  args: {
    player: { name: 'Jamie', score: 0 },
    opponent: { name: 'Taylor', score: 0 },
    draws: 0,
  },
}

