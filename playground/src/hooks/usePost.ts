import { useState } from 'react'
import type { Annotation, Target, Draft } from '../types/annotations'
import { changePost } from '../utils/changePost'
import { useStoredProgress } from './useStoredProgress'

export function usePost() {
  const { progress, setProgress, warning, reset, commit } = useStoredProgress()
  const [revision, setRevision] = useState(0)

  function applyPost(target: Target, saved?: Annotation) {
    if (saved) {
      const message = commit(changePost(progress, target, saved))

      if (message) {
        return '保存失败，当前操作已暂停。请检查浏览器存储权限和可用空间后重试。'
      }
    } else {
      setProgress(previous => changePost(previous, target), target.feedback)
    }

    setRevision(previous => previous + 1)
    target.after?.()

    return ''
  }

  function edit(draft: Draft | null) {
    setProgress(previous => ({
      ...previous,
      draft,
    }))
  }

  return {
    ...progress,
    setProgress,
    setRevision,
    reset,
    applyPost,
    edit,
    revision,
    warning,
  }
}
