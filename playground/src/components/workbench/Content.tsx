import type { PanelProps } from '../../types/board'
import { Editor } from '../editor/Editor'
import { Post } from '../editor/Post'
import { Empty } from './Empty'

export function Content({ board, form }: PanelProps) {
  if (board.review && !board.current) {
    return <Empty {...board} />
  }

  return (
    <>
      <Post
        key={`${board.tab}-${board.index}`}
        {...board}
      />
      <Editor
        key={board.revision}
        board={board}
        form={form}
      />
    </>
  )
}
