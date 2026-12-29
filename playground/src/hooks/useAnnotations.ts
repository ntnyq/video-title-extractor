import { notify } from '../lib/feedback'
import { download } from '../utils/annotations'
import { useImport } from './useImport'
import { useProgress } from './useProgress'

export type Workspace = ReturnType<typeof useAnnotations>

export function useAnnotations() {
  const { setProgress, setRevision, reset, ...workspace } = useProgress()
  const { load, cancelImport } = useImport(workspace)
  const { text, records } = workspace

  function exportRows() {
    if (!records.size) {
      notify('请先保存标注', 'warning')

      return
    }

    try {
      download(records)
      notify(`已导出 ${records.size} 条标注`)
    } catch {
      notify('导出失败，请重试', 'error')
    }
  }

  function remove(value: string) {
    setProgress(previous => {
      const remaining = new Map(previous.records)

      const reviewed = { ...previous.reviewed }

      Reflect.deleteProperty(reviewed, value)
      remaining.delete(value)

      return {
        ...previous,
        records: remaining,
        reviewed,
      }
    }, '已删除这条标注')

    if (value === text) {
      setRevision(previous => previous + 1)
    }
  }

  function clearAll() {
    const failure = reset()

    if (failure) {
      notify(failure, 'error')

      return false
    }

    cancelImport()
    setRevision(previous => previous + 1)
    notify('已清空标注和进度')

    return true
  }

  return {
    ...workspace,
    remove,
    clearAll,
    load,
    exportRows,
  }
}
