import type { Board } from '../../hooks/useBoard'
import { Button } from '../ui/button'

const examples = [
  ['单集示例', '🔥 AI短剧《末日求生》第十二集，精彩继续！'],
  ['合集示例', '《星河》第二季第1至12集 #AI漫剧'],
  ['回退示例', '第三集来了！记得关注后续'],
] as const

export function Examples({ text, show }: Board) {
  return (
    <div className='mb-5 grid grid-cols-3 gap-2'>
      {examples.map(([label, value]) => (
        <Button
          variant='outline'
          className='aria-pressed:border-primary aria-pressed:text-primary max-sm:px-2'
          key={label}
          aria-pressed={text === value}
          onClick={() => show(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
