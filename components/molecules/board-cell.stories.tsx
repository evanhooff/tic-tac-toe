import BoardCell from './board-cell'

const meta = {
  title: 'Molecules/BoardCell',
  component: BoardCell,
  parameters: {
    layout: 'centered',
  },
  args: {
    row: 1,
    column: 1,
    onPlay: () => {},
  },
}

export default meta

export const Empty = {
  args: {
    value: null,
    disabled: false,
  },
}

export const XMark = {
  args: {
    value: 'X',
    disabled: false,
  },
}

export const OMark = {
  args: {
    value: 'O',
    disabled: false,
  },
}

export const Disabled = {
  args: {
    value: null,
    disabled: true,
  },
}

export const Winning = {
  args: {
    value: 'X',
    disabled: true,
    variant: 'winning',
  },
}
