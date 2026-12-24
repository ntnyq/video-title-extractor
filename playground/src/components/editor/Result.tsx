import { ScanLine } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { preview } from '../../utils/annotations'
import { FallbackReason } from '../extraction/FallbackReason'
import { Badge } from '../ui/badge'
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card'

export function Result({ prediction, text }: Board) {
  const empty = !text.trim()

  return (
    <Card className='max-sm:py-4'>
      <CardHeader className='gap-3 max-sm:px-4'>
        <CardDescription className='flex items-center gap-2'>
          <ScanLine className='size-4' />
          模型预测
          {!empty && (
            <Badge
              variant='secondary'
              className='ml-auto'
            >
              候选分数 {prediction.confidence.toFixed(3)}
            </Badge>
          )}
        </CardDescription>
        <CardTitle className='text-lg leading-snug wrap-anywhere sm:text-xl'>
          {empty ? '等待输入正文' : preview(prediction)}
        </CardTitle>
        {!empty && <FallbackReason prediction={prediction} />}
      </CardHeader>
    </Card>
  )
}
