import { Keyboard } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { useShortcuts } from '../../hooks/useShortcuts'
import { IconButton } from '../IconButton'
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '../ui/dialog'
import { Kbd } from '../ui/kbd'
import { ReviewActions } from './ReviewActions'
import { SaveActions } from './SaveActions'

export function Actions(board: Board) {
  useShortcuts(board)

  return (
    <footer className='border-t pb-[env(safe-area-inset-bottom)]'>
      <div className='mx-auto flex w-full max-w-5xl flex-wrap items-center justify-end gap-2 px-3 py-4 max-[380px]:gap-1 sm:px-8 [@media(max-height:440px)]:py-2'>
        <Dialog>
          <DialogTrigger asChild>
            <IconButton
              label='快捷键'
              className='mr-auto max-[960px]:hidden'
            >
              <Keyboard />
            </IconButton>
          </DialogTrigger>
          <DialogContent
            aria-describedby={undefined}
            className='sm:max-w-sm'
          >
            <DialogTitle>键盘快捷键</DialogTitle>
            <p>
              <Kbd>⌘ / Ctrl + Enter</Kbd>　执行主操作
            </p>
            {!board.review && (
              <p>
                <Kbd>⌘ / Ctrl + S</Kbd>　保存标注
              </p>
            )}
            <p>
              <Kbd>Alt + ← / →</Kbd>　上一条 / 下一条
            </p>
          </DialogContent>
        </Dialog>
        {board.review ? (
          <ReviewActions {...board} />
        ) : (
          <SaveActions {...board} />
        )}
      </div>
    </footer>
  )
}
