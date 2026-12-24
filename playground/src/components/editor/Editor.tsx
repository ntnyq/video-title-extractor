import { RotateCcw } from 'lucide-react'
import type { RefObject } from 'react'
import { draftFields } from '../../constants/annotations'
import type { Board } from '../../hooks/useBoard'
import type { Draft, Field } from '../../types/annotations'
import { readDraft, readForm } from '../../utils/annotations'
import { IconButton } from '../IconButton'
import { Badge } from '../ui/badge'
import { Fields } from './Fields'
import { Result } from './Result'
import { ReviewNote } from './ReviewNote'

function formActions(board: Board) {
  const { prediction } = board
  const saved = board.records.get(board.text)

  function update(editor: HTMLFormElement | null, part?: string) {
    if (!editor) {
      return
    }

    const next: Draft = readDraft(new FormData(editor))
    const baseline = saved ?? prediction

    next.part = part ?? next.part

    board.edit(
      draftFields.some(key => next[key] !== String(baseline[key] ?? ''))
        ? next
        : null,
    )
  }

  function restore(editor: HTMLFormElement | null, field?: Field) {
    if (!editor) {
      return
    }

    const keys = field ? [field] : draftFields

    for (const key of keys) {
      const input = editor.elements.namedItem(key)

      if (key !== 'part' && input instanceof HTMLInputElement) {
        input.value = String(prediction[key] ?? '')
      }
    }

    update(editor, keys.includes('part') ? (prediction.part ?? '') : undefined)
  }

  return {
    update,
    restore,
  }
}

function AnnotationStatus({ draft, records, text, review }: Board) {
  const saved = records.get(text)

  return (
    <>
      {draft && <Badge variant='secondary'>未保存</Badge>}
      {!draft && saved && !review && (
        <Badge variant='secondary'>
          {saved.series === null ? '已回退' : '已标注'}
        </Badge>
      )}
    </>
  )
}

export function Editor({
  board,
  form,
}: {
  board: Board
  form: RefObject<HTMLFormElement | null>
}) {
  const { text, review, save } = board

  const { update, restore } = formActions(board)

  return (
    <>
      <Result {...board} />
      <div className='mt-6 flex items-center gap-2'>
        <h2 className='text-base font-semibold'>
          {review ? '已保存的标注' : '标题标注'}
        </h2>
        <AnnotationStatus {...board} />
        <IconButton
          label={review ? '采用模型预测' : '恢复模型预测'}
          className='ml-auto'
          disabled={!text.trim()}
          onClick={() => restore(form.current)}
        >
          <RotateCcw />
        </IconButton>
      </div>
      <form
        key={JSON.stringify(board.settings)}
        id='annotation'
        ref={form}
        onChange={event => update(event.currentTarget)}
        onSubmit={event => {
          event.preventDefault()
          const submitter = event.nativeEvent.submitter

          save(
            readForm(text, new FormData(event.currentTarget)),
            submitter instanceof HTMLButtonElement
              && submitter.value === 'next',
          )
        }}
      >
        <Fields
          board={board}
          restore={key => restore(form.current, key)}
          onPartChange={part => update(form.current, part)}
        />
      </form>
      {review && <ReviewNote {...board} />}
    </>
  )
}
