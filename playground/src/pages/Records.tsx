import { History, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IconButton } from '../components/IconButton'
import { DeleteMessage } from '../components/records/DeleteMessage'
import { RecordList } from '../components/records/RecordList'
import { StorageStatus } from '../components/records/StorageStatus'
import { Badge } from '../components/ui/badge'
import { Empty, EmptyDescription } from '../components/ui/empty'
import type { Workspace } from '../hooks/useAnnotations'
import type { Confirmation } from '../types/records'

export function Records({
  records,
  reopen,
  warning,
  remove,
  clearAll,
}: Workspace) {
  const [pending, setPending] = useState<Confirmation | null>(null)

  return (
    <section className='mx-auto w-[88%] max-w-240 py-6 max-[1150px]:w-[92%] max-[720px]:w-[calc(100%-36px)] max-[380px]:w-[calc(100%-22px)]'>
      <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
        <h2 className='flex items-center gap-2 text-base font-semibold'>
          <History className='size-4' />
          标注记录 <Badge variant='secondary'>{records.size} 条</Badge>
        </h2>
        <IconButton
          label='清空全部标注和进度'
          className='text-destructive enabled:hover:bg-destructive/10 enabled:hover:text-destructive'
          aria-haspopup='dialog'
          onClick={() => setPending({ text: null, confirm: clearAll })}
        >
          <Trash2 />
        </IconButton>
      </div>
      {!warning && <StorageStatus />}
      {pending && (
        <ConfirmDialog
          title={
            pending.text === null ? '清空全部标注和进度？' : '删除这条标注？'
          }
          label={pending.text === null ? '确认清空' : '确认删除'}
          confirm={pending.confirm}
          close={() => setPending(null)}
        >
          <DeleteMessage text={pending.text} />
        </ConfirmDialog>
      )}
      {records.size ? (
        <RecordList
          records={records}
          reopen={reopen}
          requestDelete={text =>
            setPending({ text, confirm: () => remove(text) })
          }
        />
      ) : (
        <Empty className='border'>
          <EmptyDescription>保存标注后，可在这里查看和修改</EmptyDescription>
        </Empty>
      )}
    </section>
  )
}
