import { useLayoutEffect, useRef, useState } from 'react'
import type { Target } from '../types/annotations'
import type { usePost } from './usePost'

export function useDraftGuard({
  draft,
  applyPost,
}: ReturnType<typeof usePost>) {
  const [pending, setPending] = useState<{
    action: string
    target: Target
  } | null>(null)
  const hasDraft = useRef(draft !== null)

  useLayoutEffect(() => {
    hasDraft.current = draft !== null
  }, [draft])

  function request(action: string, target: Target) {
    if (hasDraft.current) {
      setPending({ action, target })
    } else {
      applyPost(target)
    }
  }

  return {
    pending,
    request,
    dismiss: () => setPending(null),
  }
}
