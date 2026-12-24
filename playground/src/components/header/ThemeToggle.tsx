import { Moon, Sun } from 'lucide-react'
import type { useDark } from '../../hooks/useDark'
import { IconButton } from '../IconButton'

export function ThemeToggle({ dark, toggle }: ReturnType<typeof useDark>) {
  return (
    <IconButton
      label={dark ? '切换到浅色模式' : '切换到深色模式'}
      onClick={toggle}
    >
      {dark ? <Sun /> : <Moon />}
    </IconButton>
  )
}
