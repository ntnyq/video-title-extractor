import { Pencil } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { IconButton } from '../IconButton'
import { MarkedText } from './MarkedText'

export function PostPreview({
  board,
  edit,
}: {
  board: Board
  edit: () => void
}) {
  const { text, review } = board

  return (
    <section className='pt-6 max-[720px]:pt-3'>
      <div className='flex items-center gap-2.5'>
        <h2 className='text-base font-semibold'>帖子正文</h2>
        <small className='text-xs text-muted-foreground'>
          {Array.from(text).length} 字
        </small>
        {!review && (
          <IconButton
            label='编辑正文'
            className='ml-auto'
            onClick={edit}
          >
            <Pencil />
          </IconButton>
        )}
      </div>
      <MarkedText {...board} />
    </section>
  )
}
