import PlayersRow from './players-row'

const meta = {
  title: 'Organisms/PlayersRow',
  component: PlayersRow,
  parameters: {
    layout: 'centered',
  },
  args: {
    firstPlayer: {
      avatar: 'J',
      avatarTone: 'player',
      name: 'Jamie',
      detail: 'X · YOU',
      isActive: true,
      turnLabel: 'YOUR TURN',
    },
    secondPlayer: {
      avatar: '✳',
      avatarTone: 'opponent',
      name: 'Computer',
      detail: 'O · BOT',
      isActive: false,
      turnLabel: '',
    },
    separator: 'VS',
  },
}

export default meta

export const ComputerGame = {}

export const FriendGame = {
  args: {
    firstPlayer: {
      avatar: '×',
      avatarTone: 'player',
      name: 'Jamie',
      detail: 'PLAYER X',
      isActive: false,
    },
    secondPlayer: {
      avatar: '○',
      avatarTone: 'opponent',
      name: 'Taylor',
      detail: 'PLAYER O',
      isActive: true,
    },
    separator: 'vs',
  },
}
