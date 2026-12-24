import { useMediaQuery, useLocalStorage } from '@mantine/hooks'
import { useLayoutEffect } from 'react'

export function useDark() {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)', undefined, {
    getInitialValueInEffect: false,
  })
  const [theme, setTheme] = useLocalStorage<'auto' | 'light' | 'dark'>({
    key: 'video-title-extractor:playground:theme',
    defaultValue: 'auto',
    getInitialValueInEffect: false,
  })
  const dark = theme === 'auto' ? systemDark : theme === 'dark'

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return {
    dark,
    toggle: () => setTheme(dark ? 'light' : 'dark'),
  }
}
