import { Download } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import type { useDark } from '../../hooks/useDark'
import { IconButton } from '../IconButton'
import { Separator } from '../ui/separator'
import { Brand } from './Brand'
import { ImportButton } from './ImportButton'
import { Navigation } from './Navigation'
import { Storage } from './Storage'
import { ThemeToggle } from './ThemeToggle'

export function Header({
  theme,
  ...board
}: Board & { theme: ReturnType<typeof useDark> }) {
  return (
    <header className='flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b px-3 py-2 md:px-6 md:py-3'>
      <Brand />
      <Navigation board={board} />
      <div className='ml-auto flex items-center gap-1'>
        <Storage {...board} />
        <ImportButton load={board.load} />
        <IconButton
          label='导出 JSONL'
          disabled={!board.records.size}
          onClick={() => board.exportRows()}
        >
          <Download />
        </IconButton>
        <Separator
          orientation='vertical'
          className='mx-1 data-[orientation=vertical]:h-5'
        />
        <ThemeToggle {...theme} />
      </div>
    </header>
  )
}
