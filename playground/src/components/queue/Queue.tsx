import { Inbox } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { Empty, EmptyDescription, EmptyMedia } from '../ui/empty'
import { Progress } from '../ui/progress'
import { ScrollArea } from '../ui/scroll-area'
import { Entry } from './Entry'
import { Filters } from './Filters'

export function Queue({ board, close }: { board: Board; close: () => void }) {
  const { items, visible, review, total } = board
  const count = items.filter(item => item.saved).length
  const empty = review ? '暂无待复核样本' : '导入 JSONL 后在此查看队列'

  return (
    <aside className='flex h-full min-h-0 w-[clamp(320px,24vw,360px)] flex-col border-r bg-muted/30 px-3 pt-6'>
      <div className='px-1'>
        <div className='flex items-center justify-between gap-2.5'>
          <h2 className='text-base font-semibold'>
            {review ? '待复核' : '导入队列'}
          </h2>
          <span className='text-xs text-muted-foreground'>
            {review ? `剩余 ${items.length} 条` : `已完成 ${count} / ${total}`}
          </span>
        </div>
        {!review && (
          <Progress
            aria-label='标注进度'
            className='mt-3 h-1.5'
            value={(100 * count) / (total || 1)}
          />
        )}
        <Filters {...board} />
      </div>
      <ScrollArea className='min-h-0 flex-1'>
        {visible.map(item => (
          <Entry
            key={`${item.text}-${item.index}`}
            item={item}
            board={board}
            close={close}
          />
        ))}
        {!visible.length && (
          <Empty className='mt-2 gap-2 border bg-background md:px-2 md:py-8'>
            <EmptyMedia variant='icon'>
              <Inbox />
            </EmptyMedia>
            <EmptyDescription>
              {items.length ? '没有匹配的样本' : empty}
            </EmptyDescription>
          </Empty>
        )}
      </ScrollArea>
    </aside>
  )
}
