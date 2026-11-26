import PlayerChip from './player-chip'

const meta = {
  title: 'Molecules/PlayerChip',
  component: PlayerChip,
  parameters: {
    layout: 'centered',
  },
  args: {
    avatar: 'J',
    avatarTone: 'player',
    name: 'Jamie',
    detail: 'X · YOU',
    isActive: false,
  },
}

export default meta

export const Player = {}

export const ActivePlayer = {
  args: {
    isActive: true,
    turnLabel: 'YOUR TURN',
  },
}

export const Computer = {
  args: {
    avatar: '✳',
    avatarTone: 'opponent',
    name: 'Computer',
    detail: 'O · BOT',
    isActive: true,
    turnLabel: 'THINKING',
  },
}
