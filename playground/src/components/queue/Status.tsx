import {
  Circle,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Undo2,
} from 'lucide-react'
import type { Sample } from '../../types/annotations'

export function Status({
  item,
  active,
  review,
}: {
  item: Sample
  active: boolean
  review: boolean
}) {
  if (active) {
    return (
      <CircleDot
        aria-label='当前条目'
        className='size-4 text-primary'
      />
    )
  }

  if (review) {
    return <CircleAlert className='size-4 text-amber-600' />
  }

  if (item.status === '已回退') {
    return <Undo2 className='size-4' />
  }

  if (item.saved) {
    return <CircleCheck className='size-4 text-emerald-600' />
  }

  return <Circle className='size-4 text-muted-foreground/50' />
}
