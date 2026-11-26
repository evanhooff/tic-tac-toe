import type { ReactNode } from 'react'

type GameLayoutProps = {
  children: ReactNode
  id?: string
}

export default function GameLayout({ children, id }: GameLayoutProps) {
  return (
    <main
      className="mx-auto grid w-full max-w-[1090px] flex-1 grid-cols-[minmax(0,1fr)_440px] items-center gap-[100px] py-[54px] pb-[62px] min-[1200px]:gap-[130px] max-[850px]:grid-cols-[minmax(0,1fr)_400px] max-[850px]:gap-[38px] max-[680px]:flex max-[680px]:flex-col max-[680px]:items-stretch max-[680px]:gap-7 max-[680px]:py-10 max-[680px]:pb-[38px]"
      id={id}
    >
      {children}
    </main>
  )
}
