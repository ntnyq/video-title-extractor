import { HardDrive } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'

export function Storage({ warning }: Board) {
  return warning ? null : (
    <small className='mr-3 flex items-center gap-2 text-xs text-muted-foreground max-lg:hidden'>
      <HardDrive className='size-4' />
      进度已保存在本机
    </small>
  )
}
