import type { Confirmation } from '../../types/records'

export function DeleteMessage({ text }: Pick<Confirmation, 'text'>) {
  return text === null ? (
    <p>
      将删除当前浏览器中所有标注记录、导入队列、当前位置、正文和草稿。此操作无法撤销，建议先导出
      JSONL。
    </p>
  ) : (
    <>
      <p className='mb-3 max-h-[30dvh] overflow-auto rounded-lg bg-muted p-3 wrap-anywhere whitespace-pre-wrap text-foreground'>
        {text}
      </p>
      <p>删除后无法撤销。导入队列、当前位置和草稿会保留。</p>
    </>
  )
}
