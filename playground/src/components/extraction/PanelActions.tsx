import { RotateCcw } from 'lucide-react'
import { initialSettings } from '../../constants/extraction'
import type { Controls } from '../../types/extraction'
import { IconButton } from '../IconButton'
import { Button } from '../ui/button'
import { SheetFooter, SheetDescription } from '../ui/sheet'

export function PanelActions({
  change,
  close,
  disabled,
  apply,
}: {
  change: Controls['change']
  close: () => void
  disabled: boolean
  apply: () => void
}) {
  return (
    <SheetFooter className='gap-0 border-t border-border px-6 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] max-sm:px-4'>
      <SheetDescription className='text-xs [@media(max-height:440px)]:sr-only'>
        应用到工作台和复核队列，刷新后恢复默认配置。
      </SheetDescription>
      <div className='mt-2 flex items-center gap-2.5'>
        <IconButton
          label='恢复默认'
          className='mr-auto'
          onClick={() => change(initialSettings)}
        >
          <RotateCcw />
        </IconButton>
        <Button
          variant='outline'
          onClick={close}
        >
          取消
        </Button>
        <Button
          disabled={disabled}
          onClick={() => {
            close()
            apply()
          }}
        >
          应用
        </Button>
      </div>
    </SheetFooter>
  )
}
