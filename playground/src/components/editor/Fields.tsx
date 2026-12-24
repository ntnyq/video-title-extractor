import { labels, draftFields } from '../../constants/annotations'
import type { Board } from '../../hooks/useBoard'
import type { Field as FieldName } from '../../types/annotations'
import { Button } from '../ui/button'
import { FieldGroup, Field, FieldLabel, FieldError } from '../ui/field'
import { FieldInput } from './FieldInput'

export function Fields({
  board,
  restore,
  onPartChange,
}: {
  board: Board
  onPartChange: (part: string) => void
  restore: (key: FieldName) => void
}) {
  const { prediction, review, current, text, records, draft } = board
  const row = draft ?? records.get(text) ?? prediction

  const start = Number(row.episode)
  const end = Number(row.episodeEnd)
  const invalidRange = end > 0 && (!start || end <= start)

  return (
    <FieldGroup className='mt-4 grid grid-cols-4 gap-x-4.5 gap-y-5 max-[720px]:mt-2 max-[720px]:grid-cols-2 max-[720px]:gap-x-3 max-[720px]:gap-y-4'>
      {draftFields.map(key => {
        const value = String(row[key] ?? '')
        const invalid = key === 'episodeEnd' && invalidRange
        const changed =
          review
          && current?.changes.includes(key) === true
          && value !== String(prediction[key] ?? '')

        return (
          <Field
            key={key}
            data-changed={changed}
            className='group min-w-0 gap-2 min-[720px]:nth-[-n+2]:col-span-2'
          >
            <AnnotationLabel name={key} />
            <FieldInput
              invalid={invalid}
              onPartChange={onPartChange}
              name={key}
              value={value}
            />
            {invalid && (
              <FieldError id='range-error'>末集须大于首集</FieldError>
            )}
            {changed && (
              <Button
                variant='ghost'
                size='sm'
                className='h-auto max-w-full py-2 wrap-anywhere whitespace-normal text-amber-800 max-sm:px-1 dark:text-amber-300'
                type='button'
                onClick={() => restore(key)}
              >
                {prediction[key] == null
                  ? '清空字段'
                  : `填入「${prediction[key]}」`}
              </Button>
            )}
          </Field>
        )
      })}
    </FieldGroup>
  )
}

function AnnotationLabel({ name }: { name: FieldName }) {
  return (
    <FieldLabel
      htmlFor={`annotation-${name}`}
      className='leading-5'
    >
      <span
        data-field={name}
        className='inline-block size-2 rounded-xs bg-blue-500 data-[field=episode]:bg-emerald-500 data-[field=episodeEnd]:bg-emerald-500 data-[field=episodeTitle]:bg-orange-400 data-[field=part]:hidden data-[field=season]:hidden'
      />
      {labels[name]}
    </FieldLabel>
  )
}
