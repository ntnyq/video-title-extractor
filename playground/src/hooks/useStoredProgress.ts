import { useLayoutEffect, useRef, useState } from 'react'
import { notify } from '../lib/feedback'
import type { Progress } from '../types/annotations'
import {
  clearProgress,
  initialProgress,
  loadProgress,
  saveProgress,
} from '../utils/storage'

export function useStoredProgress() {
  const [initial] = useState(loadProgress)
  const [progress, setProgress] = useState(initial.progress)
  const [warning, setWarning] = useState(initial.warning)
  const persisted = useRef(progress)
  const feedback = useRef('')

  function updateProgress(
    update: (previous: Progress) => Progress,
    message = '',
  ) {
    feedback.current = message
    setProgress(update)
  }

  useLayoutEffect(() => {
    if (progress !== persisted.current) {
      const failure = saveProgress(progress)

      setWarning(failure)
      persisted.current = progress

      if (feedback.current) {
        notify(failure || feedback.current, failure ? 'warning' : 'success')
        feedback.current = ''
      }
    }
  }, [progress])

  function commit(next: Progress) {
    const message = saveProgress(next)

    if (!message) {
      persisted.current = next
      setProgress(next)
      setWarning('')
    }

    return message
  }

  function reset() {
    const failure = clearProgress()

    setWarning(failure)

    if (!failure) {
      const fresh = initialProgress()

      persisted.current = fresh
      setProgress(fresh)
    }

    return failure
  }

  return {
    progress,
    commit,
    setProgress: updateProgress,
    warning,
    reset,
  }
}
