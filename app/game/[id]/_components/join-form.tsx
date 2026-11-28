'use client'
import WelcomeIllustration from '@/components/molecules/welcome-illustration'
import { UserRound } from 'lucide-react'
import { Button } from '@/components/atoms/button'

export default function JoinForm({ game, name, setName, join, isJoining }: { game: { name_x: string }, name: string; setName: (name: string) => void; join: () => Promise<void>; isJoining: boolean; }) {
  return (
    <div className="flex flex-col items-stretch px-10 pb-6 pt-8 max-md:px-7 max-md:pb-6 max-md:pt-6">
        <WelcomeIllustration />
        <div className="text-center">
            <span className="text-xs font-bold tracking-[.17em] text-emerald-700">YOU’RE INVITED</span>
            <h2 className="my-2 mb-2 font-serif text-2xl font-normal leading-[1.18] tracking-tight text-stone-800">{game.name_x} invited you!</h2>
            <p className="m-0 text-xs text-stone-500">Choose a name to join the game.</p>
        </div>
        <form
            className="mt-7"
            onSubmit={(event) => event.preventDefault()}
        >
            <label className="mb-2 block text-xs font-bold tracking-[.13em] text-stone-600" htmlFor="player-name">YOUR NAME</label>
            <div className="flex h-12 items-center gap-2.5 rounded-lg border border-stone-200 bg-card px-3 text-stone-500 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100">
                <UserRound className="size-4" />
                <input
                    className="min-w-0 w-full border-0 bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400 focus-visible:outline-none"
                    id="player-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your name"
                />
            </div>
            <Button
                className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-emerald-700 text-xs font-semibold text-stone-50 transition-[background,transform] duration-200 hover:-translate-y-px hover:bg-emerald-900 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50"
                disabled={!name.trim() || isJoining}
                aria-busy={isJoining}
                type="button"
                onClick={() => void join()}
            >
                {isJoining ? 'Joining…' : 'Join game'}
            </Button>
        </form>
    </div>
  )
}
