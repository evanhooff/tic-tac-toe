'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'

const links = [
  { href: '/', label: 'Back to game' },
  { href: '/components', label: 'Components' },
]

export default function GameNavbar() {
  const pathname = usePathname()
  const currentPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  const visibleLinks = links.filter(({ href }) => href !== currentPath)

  return (
    <nav aria-label="Main navigation">
      <NavigationMenu>
        <NavigationMenuList>
          {visibleLinks.map(({ href, label }) => (
            <NavigationMenuItem key={href}>
              <NavigationMenuLink
                render={<Link href={href} />}
                className="text-[11px] text-[#777c74] no-underline hover:text-sage-dark focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-[#9ab59f] focus-visible:outline-offset-3"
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
