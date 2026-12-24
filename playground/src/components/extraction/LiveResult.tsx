import type { Settings } from '../../types/extraction'
import { preview } from '../../utils/annotations'
import { createPreview } from '../../utils/extraction'
import { FallbackReason } from './FallbackReason'

export function LiveResult({
  values,
  text,
}: {
  values: Settings
  text: string
}) {
  const result = createPreview(values)(text)

  return (
    <div
      className='max-h-[30dvh] shrink-0 overflow-y-auto border-y bg-muted px-6 py-4 wrap-anywhere max-sm:px-4'
      aria-live='polite'
    >
      <div className='flex items-center justify-between gap-2.5'>
        当前正文预览{' '}
        {text.trim() && <span>候选分数 {result.confidence.toFixed(3)}</span>}
      </div>
      <strong className='mt-2 block text-base font-semibold'>
        {text.trim() ? preview(result) : '等待输入正文'}
      </strong>
      {text.trim() && <FallbackReason prediction={result} />}
    </div>
  )
}
