import { useLayoutEffect } from 'react'
import type { Sample } from '../types/annotations'
import type { Workspace } from './useAnnotations'

export function useCurrent(
  workspace: Workspace,
  items: Sample[],
  review: boolean,
) {
  const { text, index, draft, applyPost } = workspace
  const current = items.find(item =>
    review ? item.text === text : item.index === index,
  )
  const first = items[0]

  useLayoutEffect(() => {
    if (review && !current && first && !draft) {
      applyPost({ text: first.text })
    }
  }, [review, current, first, draft, applyPost])

  return current
}
