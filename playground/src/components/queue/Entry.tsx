import { useEffect, useRef } from 'react'
import { labels } from '../../constants/annotations'
import type { Board } from '../../hooks/useBoard'
import type { Sample } from '../../types/annotations'
import { Button } from '../ui/button'
import { Status } from './Status'

export function Entry({
  board,
  item,
  close,
}: {
  board: Board
  item: Sample
  close: () => void
}) {
  const active = board.current === item && (board.review || !board.detached)
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (active && board.position >= 0) {
      ref.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [active, board.position])
  const name = item.saved?.series ?? item.prediction.series
  const summary = item.changes
    .map(key => labels[key] + (item.saved?.[key] == null ? '缺失' : '不同'))
    .join('、')

  return (
    <Button
      variant='ghost'
      ref={ref}
      className='h-auto w-full gap-3 px-3 py-3 text-left focus-visible:ring-inset aria-current:bg-accent aria-current:text-accent-foreground'
      aria-current={active}
      onClick={() => {
        close()

        if (!active) {
          board.select(item)
        }
      }}
    >
      <small className='text-xs text-muted-foreground'>
        {String(item.index + 1).padStart(3, '0')}
      </small>
      <span className='min-w-0 flex-1'>
        <strong className='mb-1 block truncate font-medium'>
          {name ?? item.text}
        </strong>
        <small className='block truncate text-xs text-muted-foreground'>
          {board.review ? summary : item.text}
        </small>
      </span>
      {board.options.lowFirst && (
        <small className='text-xs text-muted-foreground'>
          {item.prediction.confidence.toFixed(3)}
        </small>
      )}
      <span aria-label={item.status}>
        <Status
          item={item}
          active={active}
          review={board.review}
        />
      </span>
    </Button>
  )
}
