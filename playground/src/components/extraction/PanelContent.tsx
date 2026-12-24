import { useState } from 'react'
import type { Board } from '../../hooks/useBoard'
import { settingsError } from '../../utils/extraction'
import { Alert, AlertDescription } from '../ui/alert'
import { ScrollArea } from '../ui/scroll-area'
import { SheetTitle } from '../ui/sheet'
import { Limits } from './Limits'
import { LiveResult } from './LiveResult'
import { PanelActions } from './PanelActions'
import { Rules } from './Rules'

export function PanelContent({
  board,
  close,
}: {
  board: Board
  close: () => void
}) {
  const [values, change] = useState(board.settings)
  const error = settingsError(values)

  return (
    <>
      <SheetTitle className='px-6 py-5 max-sm:px-4'>提取配置</SheetTitle>
      <ScrollArea className='min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain'>
        <div className='top-0 z-10 [@media(min-height:540px)]:sticky'>
          {error ? (
            <Alert
              variant='destructive'
              className='max-h-[30dvh] overflow-y-auto rounded-none wrap-anywhere'
            >
              <AlertDescription className='text-inherit'>
                {error}
              </AlertDescription>
            </Alert>
          ) : (
            <LiveResult
              values={values}
              text={board.text}
            />
          )}
        </div>
        <div className='space-y-5.5 px-6 py-5 max-sm:px-4'>
          <Limits
            values={values}
            change={change}
          />
          <Rules
            values={values}
            change={change}
          />
        </div>
      </ScrollArea>
      <PanelActions
        change={change}
        close={close}
        disabled={!!error}
        apply={() => board.applySettings(values)}
      />
    </>
  )
}
