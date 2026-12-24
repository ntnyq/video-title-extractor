import { Save, ArrowRight } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { IconButton } from '../IconButton'
import { Button } from '../ui/button'
import { FallbackActions } from './FallbackActions'

export function SaveActions({ text, total, save }: Board) {
  const disabled = !text.trim()

  function fallback(advance: boolean) {
    save({ text, series: null }, advance)
  }

  return (
    <>
      <FallbackActions
        disabled={disabled}
        queued={!!total}
        fallback={fallback}
      />
      {total ? (
        <>
          <IconButton
            label='保存标注'
            variant='outline'
            type='submit'
            id='save'
            form='annotation'
            disabled={disabled}
          >
            <Save />
          </IconButton>
          <Button
            id='primary'
            data-primary='true'
            form='annotation'
            value='next'
            disabled={disabled}
          >
            保存并下一条 <ArrowRight />
          </Button>
        </>
      ) : (
        <Button
          id='save'
          data-primary='true'
          form='annotation'
          disabled={disabled}
        >
          <Save />
          保存标注
        </Button>
      )}
    </>
  )
}
