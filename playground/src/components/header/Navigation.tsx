import { tabs } from '../../constants/board'
import type { Board } from '../../hooks/useBoard'
import { Button } from '../ui/button'
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from '../ui/navigation-menu'

export function Navigation({ board }: { board: Board }) {
  return (
    <NavigationMenu
      aria-label='主导航'
      viewport={false}
      className='max-sm:order-last max-sm:max-w-full max-sm:basis-full md:ml-4'
    >
      <NavigationMenuList>
        {tabs.map(tab => (
          <NavigationMenuItem key={tab}>
            <NavigationMenuLink
              asChild
              active={tab === board.tab}
              className='px-4 py-2 text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground max-md:px-3'
            >
              <Button
                variant='ghost'
                onClick={() => board.switchTab(tab)}
              >
                {tab}
              </Button>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
