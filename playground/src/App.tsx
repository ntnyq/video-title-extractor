import { useMediaQuery } from '@mantine/hooks'
import { useRef } from 'react'
import { Guard } from './components/Guard'
import { Header } from './components/header/Header'
import { Alert, AlertDescription } from './components/ui/alert'
import { ScrollArea } from './components/ui/scroll-area'
import { Toaster } from './components/ui/sonner'
import { useBoard } from './hooks/useBoard'
import { useDark } from './hooks/useDark'
import { Records } from './pages/Records'
import { Workbench } from './pages/Workbench'

export function App() {
  const board = useBoard()
  const theme = useDark()
  const narrow = useMediaQuery('(max-width: 639px)')
  const form = useRef<HTMLFormElement>(null)

  return (
    <>
      <Toaster
        theme={theme.dark ? 'dark' : 'light'}
        position={narrow ? 'top-center' : 'bottom-right'}
        offset={{ bottom: 88 }}
        mobileOffset={{ top: 'max(8px, env(safe-area-inset-top))' }}
        duration={2500}
        toastOptions={{
          classNames: {
            success: 'max-sm:py-2! pointer-events-none!',
          },
        }}
      />
      <Header
        {...board}
        theme={theme}
      />
      {board.warning && (
        <Alert variant='destructive'>
          <AlertDescription>{board.warning}</AlertDescription>
        </Alert>
      )}
      <Guard
        board={board}
        form={form}
      />
      {board.tab === '标注记录' ? (
        <ScrollArea className='min-h-0 flex-1'>
          <Records {...board} />
        </ScrollArea>
      ) : (
        <Workbench
          board={board}
          form={form}
        />
      )}
    </>
  )
}
