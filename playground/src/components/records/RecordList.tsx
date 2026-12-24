import { ChevronRight, Trash2 } from 'lucide-react'
import type { Workspace } from '../../hooks/useAnnotations'
import { IconButton } from '../IconButton'
import { Button } from '../ui/button'
import { Card } from '../ui/card'

export function RecordList({
  records,
  reopen,
  requestDelete,
}: Pick<Workspace, 'records' | 'reopen'> & {
  requestDelete: (text: string) => void
}) {
  return (
    <Card className='gap-0 divide-y overflow-hidden py-0 shadow-none'>
      {Array.from(records.values())
        .toReversed()
        .map(row => (
          <div
            key={row.text}
            className='flex items-center'
          >
            <Button
              variant='ghost'
              className='h-auto min-w-0 flex-1 justify-start gap-4 rounded-none border-none py-4 text-left focus-visible:ring-inset'
              onClick={() => reopen(row.text)}
            >
              <span className='max-w-2/5 truncate font-semibold'>
                {row.series ?? '沿用原文件名'}
              </span>
              <span className='flex-1 truncate text-muted-foreground'>
                {row.text}
              </span>
              <ChevronRight />
            </Button>
            <IconButton
              className='mx-1 text-muted-foreground enabled:hover:bg-destructive/10 enabled:hover:text-destructive'
              aria-label={`删除标注：${row.text}`}
              label='删除这条标注'
              aria-haspopup='dialog'
              onClick={() => requestDelete(row.text)}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
    </Card>
  )
}
