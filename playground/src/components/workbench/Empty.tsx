import type { Board } from '../../hooks/useBoard'
import { Button } from '../ui/button'
import { Empty as EmptyState, EmptyTitle } from '../ui/empty'

export function Empty(board: Board) {
  return (
    <EmptyState>
      <EmptyTitle>暂无待复核样本</EmptyTitle>
      <Button
        className='mt-5'
        onClick={() => board.switchTab('标注工作台')}
      >
        返回标注工作台
      </Button>
    </EmptyState>
  )
}
