import { ChevronDown, StepForward, Undo2 } from 'lucide-react'
import { IconButton } from '../IconButton'
import { Button } from '../ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'

interface Props {
  disabled: boolean
  queued: boolean
  fallback: (advance: boolean) => void
}

function MobileFallback({ disabled, queued, fallback }: Props) {
  return queued ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          disabled={disabled}
          className='mr-auto sm:hidden'
        >
          回退
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side='top'
        align='start'
      >
        <DropdownMenuItem onSelect={() => fallback(false)}>
          <Undo2 />
          标为回退
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => fallback(true)}>
          <StepForward />
          回退并下一条
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <Button
      variant='ghost'
      className='mr-auto sm:hidden'
      disabled={disabled}
      onClick={() => fallback(false)}
    >
      <Undo2 />
      标为回退
    </Button>
  )
}

export function FallbackActions(props: Props) {
  const { disabled, queued, fallback } = props

  return (
    <>
      <IconButton
        className='max-sm:hidden'
        label='标为回退'
        disabled={disabled}
        onClick={() => fallback(false)}
      >
        <Undo2 />
      </IconButton>
      {queued && (
        <IconButton
          className='max-sm:hidden'
          label='回退并下一条'
          disabled={disabled}
          onClick={() => fallback(true)}
        >
          <StepForward />
        </IconButton>
      )}
      <MobileFallback {...props} />
    </>
  )
}
