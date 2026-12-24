import type { Board } from '../../hooks/useBoard'
import { Button } from '../ui/button'
import { Separator } from '../ui/separator'
import { Filename } from './Filename'

export function Position(board: Board) {
  const { review, index, total, position, visible, detached, navigate } = board
  const number = review ? position : index
  const count = review ? visible.length : total

  if (!count) {
    return (
      <>
        <Filename {...board} />
        <span className='font-medium min-[960px]:hidden'>{board.tab}</span>
      </>
    )
  }

  return (
    <>
      <Filename {...board} />
      <Separator
        orientation='vertical'
        className='mx-1 data-[orientation=vertical]:h-5 max-[960px]:hidden'
      />
      {detached && !review ? (
        <Button
          variant='ghost'
          className='min-w-0 shrink px-2 whitespace-normal'
          onClick={() => navigate(index)}
        >
          返回第 {index + 1} 条
        </Button>
      ) : (
        <span className='min-w-0 font-medium wrap-anywhere'>
          {number >= 0 ? `第 ${number + 1} 条` : board.tab}{' '}
          <small className='text-xs text-muted-foreground'>/ {count}</small>
        </span>
      )}
    </>
  )
}
