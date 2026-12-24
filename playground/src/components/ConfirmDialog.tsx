import { useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, AlertDescription } from './ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog'

interface Props {
  title: string
  label: string
  children: ReactNode
  confirm: () => void
  close: () => void
  saveAndContinue?: () => string
}

export function ConfirmDialog({
  title,
  label,
  children,
  confirm,
  close,
  saveAndContinue,
}: Props) {
  const [message, setMessage] = useState('')

  return (
    <AlertDialog
      defaultOpen
      onOpenChange={open => {
        if (!open) {
          close()
        }
      }}
    >
      <AlertDialogContent className='max-h-[90dvh] overflow-auto'>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className='leading-6'>{children}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {message && (
          <Alert variant='destructive'>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            variant={saveAndContinue ? 'outline' : 'destructive'}
            onClick={confirm}
          >
            {label}
          </AlertDialogAction>
          {saveAndContinue && (
            <AlertDialogAction
              onClick={event => {
                const failure = saveAndContinue()

                if (failure) {
                  event.preventDefault()
                  setMessage(failure)
                }
              }}
            >
              保存并继续
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
