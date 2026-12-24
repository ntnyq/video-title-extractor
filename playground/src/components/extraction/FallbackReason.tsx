import { reasons } from '../../constants/extraction'
import type { Prediction } from '../../types/annotations'

export function FallbackReason({ prediction }: { prediction: Prediction }) {
  return prediction.fallback ? (
    <div className='mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground'>
      <span>回退原因 · {reasons[prediction.reason]}</span>
      <code className='rounded border bg-muted px-1.5 py-0.5 text-xs'>
        {prediction.reason}
      </code>
    </div>
  ) : null
}
