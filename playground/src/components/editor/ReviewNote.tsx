import { CircleAlert } from 'lucide-react'
import { labels } from '../../constants/annotations'
import type { Board } from '../../hooks/useBoard'
import { Alert, AlertDescription } from '../ui/alert'

export function ReviewNote({ current, prediction }: Board) {
  return (
    <Alert className='mt-5 wrap-anywhere'>
      <CircleAlert />
      <AlertDescription className='text-inherit'>
        {current?.changes
          .map(
            key =>
              `${labels[key]} · 标注「${current.saved?.[key] ?? '无'}」 / 预测「${prediction[key] ?? '无'}」`,
          )
          .join('，')}
      </AlertDescription>
    </Alert>
  )
}
