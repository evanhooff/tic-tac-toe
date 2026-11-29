'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ACTIVE_GAME_ID_KEY, clearGameStorage } from '@/lib/game-storage'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'

const links = [
  { href: '/', label: 'Home' },
  { href: '/components', label: 'Components' },
]

export default function GameNavbar() {
  const pathname = usePathname()
  const [activeGameId, setActiveGameId] = useState<string | null>(null)
  const currentPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  const activeGameHref = activeGameId ? `/game/${activeGameId}` : null
  const visibleLinks = [
    ...links,
    ...(activeGameHref ? [{ href: activeGameHref, label: 'Back to game' }] : []),
  ].filter(({ href }) => href !== currentPath)

  useEffect(() => {
    function syncActiveGame() {
      setActiveGameId(window.localStorage.getItem(ACTIVE_GAME_ID_KEY))
    }

    syncActiveGame()
    window.addEventListener('storage', syncActiveGame)
    return () => window.removeEventListener('storage', syncActiveGame)
  }, [pathname])

  useEffect(() => {
    if (!activeGameId || currentPath === activeGameHref) return

    const gameId = activeGameId
    let cancelled = false
    const channel = supabase
      .channel(`navbar-game:${gameId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${gameId}` },
        (payload) => {
          if ((payload.new as { status: string }).status !== 'closed') return
          clearGameStorage(gameId)
          setActiveGameId(null)
        },
      )
      .subscribe()

    async function checkGameStatus() {
      const { data, error } = await supabase
        .from('games')
        .select('status')
        .eq('id', gameId)
        .maybeSingle()

      if (error) {
        console.error('Could not check active game status.', error)
      } else if (!cancelled && data?.status === 'closed') {
        clearGameStorage(gameId)
        setActiveGameId(null)
      }
    }

    void checkGameStatus()

    return () => {
      cancelled = true
      void supabase.removeChannel(channel)
    }
  }, [activeGameHref, activeGameId, currentPath])

  return (
    <nav aria-label="Main navigation">
      <NavigationMenu>
        <NavigationMenuList>
          {visibleLinks.map(({ href, label }) => (
            <NavigationMenuItem key={href}>
              <NavigationMenuLink
                render={<Link href={href} />}
                className="text-xs text-stone-500 no-underline hover:text-emerald-700-dark focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3"
              >
                {label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    </nav>
  )
}
