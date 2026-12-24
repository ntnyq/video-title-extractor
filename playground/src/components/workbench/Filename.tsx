import { FileJson, GitCompare } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'

export function Filename(board: Board) {
  const { review } = board

  return (
    <span className='flex min-w-0 items-center gap-2 font-medium max-[960px]:hidden'>
      {review ? (
        <GitCompare className='size-4' />
      ) : (
        <FileJson className='size-4' />
      )}
      <span className='truncate'>
        {review ? '差异复核' : (board.filename ?? '手动标注')}
      </span>
    </span>
  )
}
