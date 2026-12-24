import { draftFields } from '../constants/annotations'
import type { Annotation, Draft, Progress } from '../types/annotations'
import { isAnnotation } from './annotations'

/**
 * Versioned browser storage key for annotation progress.
 */
const storageKey = 'video-title-extractor:playground:v1'

/**
 * Check for a non-null object that is not an array.
 *
 * @param value - Input value
 * @returns Whether fields can be read by key.
 */
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Accept older drafts without an episode title.
 *
 * @param value - Input value
 * @returns Whether the draft can be restored.
 */
function isDraft(value: unknown): value is Draft {
  return (
    isObject(value)
    && draftFields.every(
      key =>
        typeof value[key] === 'string'
        || (key === 'episodeTitle' && value[key] === undefined),
    )
  )
}

/**
 * Validate the saved queue position.
 *
 * @param position - Saved queue index
 * @param length - Queue length
 * @returns Valid index or zero for invalid or out-of-bounds values.
 */
function queueIndex(position: unknown, length: number) {
  return typeof position === 'number'
    && Number.isInteger(position)
    && position >= 0
    && position < length
    ? position
    : 0
}

/**
 * Validate locally stored queue entries.
 *
 * @param value - Input value
 * @returns Whether the queue is an array of post strings.
 */
function isQueue(value: unknown): value is string[] {
  return (
    Array.isArray(value)
    && value.every(text => typeof text === 'string' && text.trim().length > 0)
  )
}

/**
 * Validate locally stored annotations.
 *
 * @param value - Input value
 * @returns Whether each row contains a valid annotation or fallback.
 */
function isRecords(value: unknown): value is Annotation[] {
  return (
    Array.isArray(value)
    && value.every(row => isAnnotation(row) && row.series !== undefined)
  )
}

/**
 * Parse saved state and restore the record map, throwing on corrupt annotations.
 *
 * @param raw - Locally stored JSON string
 * @returns Restored workspace progress.
 */
export function parseProgress(raw: string): Progress {
  const value: unknown = JSON.parse(raw)

  if (!isObject(value) || !isRecords(value['records'])) {
    throw new Error('标注记录格式错误')
  }

  const queue = isQueue(value['queue']) ? value['queue'] : []
  const index = queueIndex(value['index'], queue.length)
  const text =
    typeof value['text'] === 'string' ? value['text'] : (queue[index] ?? '')

  return {
    ...(typeof value['reviewOrigin'] === 'string' && {
      reviewOrigin: value['reviewOrigin'],
    }),
    ...(typeof value['filename'] === 'string' && {
      filename: value['filename'],
    }),
    ...(isObject(value['reviewed']) && {
      reviewed: Object.fromEntries(
        Object.entries(value['reviewed']).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      ),
    }),
    records: new Map(value['records'].map(row => [row.text, row])),
    queue,
    index,
    text,
    draft: isDraft(value['draft']) ? value['draft'] : null,
  }
}

/**
 * Initialize the workspace on first use.
 *
 * @returns Empty queue and record map with sample text for the editor.
 */
export function initialProgress(): Progress {
  return {
    records: new Map(),
    queue: [],
    index: 0,
    text: '🔥 AI短剧《末日求生》第十二集，精彩继续！',
    draft: null,
  }
}

/**
 * Load local progress, using the initial state on failure.
 *
 * @returns Workspace progress and any loading warning.
 */
export function loadProgress() {
  const initial = initialProgress()

  try {
    const raw = window.localStorage.getItem(storageKey)

    return {
      progress: raw === null ? initial : parseProgress(raw),
      warning: '',
    }
  } catch {
    return {
      progress: initial,
      warning: '无法读取本地进度，请检查浏览器存储或重新导入 JSONL',
    }
  }
}

/**
 * Delete locally stored annotation progress.
 *
 * @returns Error message or an empty string on success.
 */
export function clearProgress() {
  try {
    window.localStorage.removeItem(storageKey)

    return ''
  } catch {
    return '无法清除浏览器中的本地数据，请检查站点存储权限后重试'
  }
}

/**
 * Convert the record map to an array and save workspace progress.
 *
 * @param progress - Current annotation progress
 * @returns Error message or an empty string on success.
 */
export function saveProgress(progress: Progress) {
  try {
    const records = Array.from(progress.records.values())

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...progress, records }),
    )

    return ''
  } catch {
    return '本地存储不可用或空间不足，最新更改仅在本页有效，请导出 JSONL'
  }
}
