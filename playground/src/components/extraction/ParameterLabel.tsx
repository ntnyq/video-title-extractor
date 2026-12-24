import type { ComponentProps } from 'react'
import { Label } from '../ui/label'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

export function ParameterLabel({
  parameter,
  ...props
}: ComponentProps<typeof Label> & { parameter: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Label {...props} />
      </TooltipTrigger>
      <TooltipContent sideOffset={4}>{parameter}</TooltipContent>
    </Tooltip>
  )
}
