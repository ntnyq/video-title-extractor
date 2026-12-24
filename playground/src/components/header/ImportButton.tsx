import { Upload } from 'lucide-react'
import { useRef } from 'react'
import type { Board } from '../../hooks/useBoard'
import { IconButton } from '../IconButton'
import { Input } from '../ui/input'

export function ImportButton({ load }: Pick<Board, 'load'>) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <>
      <Input
        className='hidden'
        hidden
        ref={input}
        type='file'
        accept='.jsonl,application/x-ndjson,text/plain'
        onChange={event => {
          const target = event.target
          const file = target.files?.[0]

          if (file) {
            load(file)
          }

          target.value = ''
        }}
      />
      <IconButton
        label='导入 JSONL'
        onClick={() => input.current?.click()}
      >
        <Upload />
      </IconButton>
    </>
  )
}
