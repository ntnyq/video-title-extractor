import { toast } from 'sonner'

/**
 * Replaces the last action toast when the operator advances through the queue.
 * @param message - Feedback for the most recent action.
 * @param type - Outcome of the action.
 */
export function notify(
  message: string,
  type: 'success' | 'error' | 'warning' = 'success',
) {
  toast[type](message, { id: 'playground-action' })
}
