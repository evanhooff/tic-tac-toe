import { RotateCcw } from 'lucide-react'
import { Button } from './button'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  args: {
    children: 'Button',
  },
}

export default meta

export const Default = {}

export const Outline = {
  args: {
    variant: 'outline',
    children: 'Outline',
  },
}

export const Secondary = {
  args: {
    variant: 'secondary',
    children: 'Secondary',
  },
}

export const Ghost = {
  args: {
    variant: 'ghost',
    children: 'Ghost',
  },
}

export const Destructive = {
  args: {
    variant: 'destructive',
    children: 'Destructive',
  },
}

export const Link = {
  args: {
    variant: 'link',
    children: 'Link',
  },
}

export const Disabled = {
  args: {
    disabled: true,
    children: 'Disabled',
  },
}

export const ExtraSmall = {
  args: {
    size: 'xs',
    children: 'Extra small',
  },
}

export const Small = {
  args: {
    size: 'sm',
    children: 'Small',
  },
}

export const Large = {
  args: {
    size: 'lg',
    children: 'Large',
  },
}

export const Icon = {
  render: () => (
    <Button size="icon" aria-label="Restart">
      <RotateCcw />
    </Button>
  ),
}

export const IconExtraSmall = {
  render: () => (
    <Button size="icon-xs" aria-label="Restart">
      <RotateCcw />
    </Button>
  ),
}

export const IconSmall = {
  render: () => (
    <Button size="icon-sm" aria-label="Restart">
      <RotateCcw />
    </Button>
  ),
}

export const IconLarge = {
  render: () => (
    <Button size="icon-lg" aria-label="Restart">
      <RotateCcw />
    </Button>
  ),
}
