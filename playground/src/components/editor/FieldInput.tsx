import type { Field } from '../../types/annotations'
import { Input } from '../ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

interface Props {
  invalid: boolean
  name: Field
  value: string
  onPartChange: (part: string) => void
}

const className =
  'w-full pointer-coarse:min-h-11 group-data-[changed=true]:border-amber-500/70 group-data-[changed=true]:bg-amber-500/5'

function PartSelect({ name, value, onPartChange }: Props) {
  return (
    <>
      <Input
        type='hidden'
        name={name}
        value={value}
      />
      <Select
        value={value || 'none'}
        onValueChange={part => onPartChange(part === 'none' ? '' : part)}
      >
        <SelectTrigger
          id={`annotation-${name}`}
          className={className}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position='popper'
          collisionPadding={8}
        >
          <SelectItem value='none'>无</SelectItem>
          <SelectItem value='上'>上</SelectItem>
          <SelectItem value='中'>中</SelectItem>
          <SelectItem value='下'>下</SelectItem>
        </SelectContent>
      </Select>
    </>
  )
}

export function FieldInput(props: Props) {
  const { name, value } = props

  if (name === 'part') {
    return <PartSelect {...props} />
  }

  if (name === 'series' || name === 'episodeTitle') {
    return (
      <Input
        id={`annotation-${name}`}
        className={className}
        name={name}
        defaultValue={value}
        required={name === 'series'}
        maxLength={name === 'series' ? 60 : undefined}
        placeholder={name === 'series' ? '请输入剧名' : '未填写'}
      />
    )
  }

  return (
    <Input
      id={`annotation-${name}`}
      className={className}
      name={name}
      aria-invalid={props.invalid}
      aria-describedby={props.invalid ? 'range-error' : undefined}
      type='number'
      inputMode='numeric'
      min='1'
      defaultValue={value}
      placeholder='—'
    />
  )
}
