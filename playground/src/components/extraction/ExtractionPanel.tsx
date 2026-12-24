import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { initialSettings } from '../../constants/extraction'
import type { Board } from '../../hooks/useBoard'
import { IconButton } from '../IconButton'
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet'
import { PanelContent } from './PanelContent'

export function ExtractionPanel({ board }: { board: Board }) {
  const [open, setOpen] = useState(false)
  const custom =
    JSON.stringify(board.settings) !== JSON.stringify(initialSettings)

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>
        <IconButton
          label='提取配置'
          variant='outline'
          className={
            custom ? 'border-primary bg-accent text-primary' : undefined
          }
        >
          <SlidersHorizontal />
        </IconButton>
      </SheetTrigger>
      <SheetContent className='w-full gap-0 sm:max-w-122.5'>
        <PanelContent
          board={board}
          close={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  )
}
