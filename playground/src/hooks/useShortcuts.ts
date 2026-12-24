import { useEffect } from 'react'
import type { Board } from './useBoard'

function runShortcut(event: KeyboardEvent, command: boolean) {
  if (command && event.key === 'Enter') {
    event.preventDefault()
    document
      .querySelector<HTMLButtonElement>('footer [data-primary=true]')
      ?.click()
  }

  if (event.altKey && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    document.getElementById(event.key)?.click()
  }

  if (command && event.key.toLowerCase() === 's') {
    event.preventDefault()
    document.getElementById('save')?.click()
  }
}

export function useShortcuts(board: Board) {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (
        event.isComposing
        || event.repeat
        || document.querySelector(
          '[role=dialog], [role=alertdialog], [role=listbox], [role=menu]',
        )
        || board.tab === '标注记录'
      ) {
        return
      }

      runShortcut(event, event.metaKey || event.ctrlKey)
    }

    window.addEventListener('keydown', keydown)

    return () => window.removeEventListener('keydown', keydown)
  }, [board.tab])
}
