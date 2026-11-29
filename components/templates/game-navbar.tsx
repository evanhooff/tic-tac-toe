'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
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
    setActiveGameId(window.localStorage.getItem('ttt-active-game-id'))
  }, [pathname])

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
