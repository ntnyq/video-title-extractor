import { Check, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Board } from '../../hooks/useBoard'
import { IconButton } from '../IconButton'
import { Textarea } from '../ui/textarea'
import { Examples } from './Examples'
import { PostPreview } from './PostPreview'

function focusPost(input: HTMLTextAreaElement | null) {
  input?.focus()
}

export function Post(board: Board) {
  const { text, show, review } = board
  const [editing, setEditing] = useState(!text)

  if (review || (!editing && text)) {
    return (
      <PostPreview
        board={board}
        edit={() => setEditing(true)}
      />
    )
  }

  return (
    <section className='pt-6 max-[720px]:pt-3'>
      <div className='flex items-center gap-2.5'>
        <h2 className='text-base font-semibold'>帖子正文</h2>
        <small className='text-xs text-muted-foreground'>
          {Array.from(text).length} 字
        </small>
        <IconButton
          label='清空正文'
          className='ml-auto'
          disabled={!text}
          onClick={() =>
            show('', () => document.querySelector('textarea')?.focus())
          }
        >
          <Trash2 />
        </IconButton>
        <IconButton
          label='完成编辑'
          variant='secondary'
          disabled={!text}
          onClick={() => setEditing(false)}
        >
          <Check />
        </IconButton>
      </div>
      <Textarea
        className='my-3 h-32 leading-relaxed'
        ref={focusPost}
        aria-label='帖子正文'
        placeholder='粘贴帖子正文，自动提取剧名和集数'
        value={text}
        onChange={event => {
          setEditing(true)
          show(event.target.value)
        }}
      />
      <Examples {...board} />
    </section>
  )
}
