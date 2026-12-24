import { useRef } from 'react'
import { notify } from '../lib/feedback'
import { parseRows } from '../utils/annotations'
import type { useProgress } from './useProgress'

export function useImport({
  request,
}: Pick<ReturnType<typeof useProgress>, 'request'>) {
  const importId = useRef(0)

  async function importFile(file: File, id: number, after?: () => void) {
    const content = await file.text()

    if (id !== importId.current) {
      return
    }

    const rows = parseRows(content)
    const queue = rows.map(row => row.text)

    request('导入文件', {
      after,
      feedback: `已导入 ${rows.length} 条样本`,
      filename: file.name,
      reviewOrigin: null,
      text: queue[0] ?? '',
      rows,
      queue,
      index: 0,
    })
  }

  function load(file: File, after?: () => void) {
    const id = ++importId.current

    importFile(file, id, after).catch(() => {
      if (id === importId.current) {
        notify('导入失败，请检查 JSONL 和 text 字段', 'error')
      }
    })
  }

  function cancelImport() {
    importId.current += 1
  }

  return {
    load,
    cancelImport,
  }
}
