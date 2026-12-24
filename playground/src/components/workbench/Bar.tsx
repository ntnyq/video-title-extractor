import {
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  SkipForward,
} from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { ExtractionPanel } from '../extraction/ExtractionPanel'
import { IconButton } from '../IconButton'
import { ButtonGroup } from '../ui/button-group'
import { Separator } from '../ui/separator'
import { Position } from './Position'

function SampleNavigation({ visible, position, next, select }: Board) {
  const previous = visible[position - 1]

  return (
    <ButtonGroup aria-label='切换样本'>
      <IconButton
        label='上一条'
        id='ArrowLeft'
        variant='outline'
        disabled={!previous}
        onClick={() => previous && select(previous)}
      >
        <ChevronLeft />
      </IconButton>
      <IconButton
        label='下一条'
        id='ArrowRight'
        variant='outline'
        disabled={!next}
        onClick={() => next && select(next)}
      >
        <ChevronRight />
      </IconButton>
    </ButtonGroup>
  )
}

export function Bar({ board, open }: { board: Board; open: () => void }) {
  const { visible, next, select, review } = board
  const skip = next ?? visible[0]

  return (
    <div className='flex min-h-16 items-center gap-2 border-b max-sm:gap-1'>
      <IconButton
        label='打开队列'
        className='min-[960px]:hidden'
        onClick={open}
      >
        <List />
      </IconButton>
      <Position {...board} />
      <div className='ml-auto'>
        <ExtractionPanel board={board} />
      </div>
      <SampleNavigation {...board} />
      <Separator
        orientation='vertical'
        className='mx-1 data-[orientation=vertical]:h-5 max-sm:hidden'
      />
      {review ? (
        <IconButton
          label='跳过'
          disabled={!skip || skip === board.current}
          onClick={() => skip && select(skip)}
        >
          <SkipForward />
        </IconButton>
      ) : (
        <IconButton
          variant='outline'
          label='新增标注'
          onClick={() => board.show('')}
        >
          <Plus />
        </IconButton>
      )}
    </div>
  )
}
