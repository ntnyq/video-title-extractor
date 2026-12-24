import { ShieldCheck } from 'lucide-react'

export function StorageStatus() {
  return (
    <p className='mb-3 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm'>
      <ShieldCheck className='size-4' />
      标注和进度自动保存在当前浏览器
    </p>
  )
}
