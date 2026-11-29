import type { ReactNode } from 'react'

type GameLayoutProps = {
  leftSlot: ReactNode
  rightSlot: ReactNode
  id?: string
}

export default function GameLayout({ leftSlot, rightSlot, id }: GameLayoutProps) {
  return (
    <main
      className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-between gap-10 py-14 pb-16 xl:gap-32 max-md:flex-col max-md:items-stretch max-md:gap-7 max-md:py-10 max-md:pb-10"
      id={id}
    >
      {leftSlot}
      {rightSlot}
    </main>
  )
}
