import { notify } from '../lib/feedback'
import type { PanelProps } from '../types/board'
import { readForm } from '../utils/annotations'
import { ConfirmDialog } from './ConfirmDialog'

export function Guard({ board, form }: PanelProps) {
  const { pending, text } = board

  if (!pending) {
    return null
  }

  function saveAndContinue() {
    const editor = form.current

    if (!text.trim()) {
      return '请先填写帖子正文'
    }

    if (editor?.checkValidity() !== true) {
      return '请填写剧名，季数和集数须为正整数'
    }

    const row = readForm(text, new FormData(editor))

    if (!row || !pending) {
      return '请检查剧名和集数范围，末集须大于首集'
    }

    const failure = board.applyPost(pending.target, row)

    if (!failure) {
      const { feedback } = pending.target

      notify(feedback != null ? `标注已保存，${feedback}` : '标注已保存')
    }

    return failure
  }

  return (
    <ConfirmDialog
      title='保存当前标注？'
      label={`放弃并${pending.action}`}
      confirm={() => board.applyPost(pending.target)}
      saveAndContinue={saveAndContinue}
      close={board.dismiss}
    >
      当前标注有未保存的修改。{pending.action}前，可以保存或放弃这些修改。
    </ConfirmDialog>
  )
}
