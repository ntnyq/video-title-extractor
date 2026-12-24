import { useState } from 'react'
import { Actions } from '../components/actions/Actions'
import { Queue } from '../components/queue/Queue'
import { ScrollArea } from '../components/ui/scroll-area'
import { Sheet, SheetContent, SheetTitle } from '../components/ui/sheet'
import { Bar } from '../components/workbench/Bar'
import { Content } from '../components/workbench/Content'
import type { PanelProps } from '../types/board'

export function Workbench({ board, form }: PanelProps) {
  const empty = board.review && !board.current
  const [opened, setOpened] = useState(false)

  function close() {
    setOpened(false)
  }

  const queue = (
    <Queue
      board={board}
      close={close}
    />
  )

  return (
    <div className='flex min-h-0 flex-1'>
      <div className='max-[960px]:hidden'>{queue}</div>
      <Sheet
        open={opened}
        onOpenChange={setOpened}
      >
        <SheetContent
          side='left'
          aria-describedby={undefined}
          className='w-[min(96vw,360px)] gap-0 pt-12 [&>aside]:w-full [&>aside]:pt-1'
        >
          <SheetTitle className='sr-only'>队列</SheetTitle>
          {queue}
        </SheetContent>
      </Sheet>
      <main className='flex min-h-0 min-w-0 flex-1 flex-col'>
        <ScrollArea
          key={`${board.tab}-${board.current?.index ?? board.index}`}
          className='min-h-0 flex-1'
        >
          <div className='mx-auto w-full max-w-5xl px-3 pb-7 sm:px-8'>
            <Bar
              board={board}
              open={() => setOpened(true)}
            />
            <Content
              board={board}
              form={form}
            />
          </div>
        </ScrollArea>
        {!empty && <Actions {...board} />}
      </main>
    </div>
  )
}
