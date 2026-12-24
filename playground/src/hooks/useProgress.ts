import { notify } from '../lib/feedback'
import type { Annotation, Target } from '../types/annotations'
import { nextTarget } from '../utils/changePost'
import { useDraftGuard } from './useDraftGuard'
import { usePost } from './usePost'

export function useProgress() {
  const post = usePost()
  const { text, queue, index, applyPost } = post
  const guard = useDraftGuard(post)
  const { request } = guard

  function show(value: string, after?: () => void) {
    request(value ? '切换正文' : '清空正文', { text: value, after })
  }

  function navigate(position: number) {
    const value = queue[position]

    if (value !== undefined) {
      request('切换正文', { text: value, index: position })
    }
  }

  function reopen(value: string) {
    const position = queue.indexOf(value)

    request('切换正文', {
      text: value,
      index: position >= 0 ? position : index,
      after: () => window.scrollTo(0, 0),
    })
  }

  function save(
    row: Annotation | undefined,
    advance = false,
    destination?: Target,
  ) {
    if (!text.trim()) {
      notify('请输入正文', 'error')

      return
    }

    if (!row) {
      notify('请填写剧名，末集需大于首集', 'error')

      return
    }

    const result = row.series === null ? '已标为回退' : '标注已保存'

    if (advance) {
      const target = destination ?? nextTarget(post)
      const failure = applyPost(target, row)

      const position =
        target.index === undefined ? '已是最后一条' : '已切换到下一条'

      notify(failure || `${result}，${position}`, failure ? 'error' : 'success')

      return
    }

    applyPost({ text, rows: [row], feedback: result })
  }

  return {
    ...post,
    save,
    ...guard,
    show,
    navigate,
    reopen,
    total: queue.length,
    detached: text !== queue[index],
  }
}
