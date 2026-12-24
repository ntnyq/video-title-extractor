import type { Annotation, Prediction } from '../types/annotations'

/**
 * Format a model prediction.
 *
 * @param prediction - Model prediction
 * @returns Series and episode preview or a prompt to keep the original filename on fallback.
 */
export function preview(prediction: Prediction) {
  if (prediction.fallback) {
    return '沿用原文件名'
  }

  const { series, season, episode, episodeEnd, part } = prediction
  const end =
    episodeEnd == null ? '' : `-${String(episodeEnd).padStart(3, '0')}`

  return [
    series,
    season == null ? '' : `第${season}季`,
    episode == null ? '' : `第${String(episode).padStart(3, '0')}${end}集`,
    part,
    prediction.episodeTitle,
  ]
    .filter(Boolean)
    .join(' · ')
}

/**
 * Validate the imported post body and optional annotations.
 *
 * @param row - Annotation row to validate or compare
 * @returns Whether the row matches the annotation schema.
 */
export function isAnnotation(row: unknown): row is Annotation {
  if (
    typeof row !== 'object'
    || row == null
    || !('text' in row)
    || typeof row.text !== 'string'
    || !row.text.trim()
  ) {
    return false
  }

  return Object.entries(row).every(([key, value]) => {
    if (value == null) {
      return true
    }

    if (['season', 'episode', 'episodeEnd'].includes(key)) {
      return Number.isInteger(value)
    }

    return (
      !['series', 'part', 'episodeTitle'].includes(key)
      || typeof value === 'string'
    )
  })
}

/**
 * Parse JSONL in order and throw on invalid rows.
 *
 * @param content - JSONL file contents
 * @returns Annotation rows in file order.
 */
export function parseRows(content: string) {
  return content
    .trim()
    .split(/\r?\n/)
    .map(line => {
      const row: unknown = JSON.parse(line)

      if (!isAnnotation(row)) {
        throw new Error('请输入正文')
      }

      return row
    })
}

/**
 * Read a text field from the form.
 *
 * @param data - Current form data
 * @param name - Form field name
 * @returns Raw string or an empty string for missing or non-text fields.
 */
function field(data: FormData, name: string) {
  const value = data.get(name)

  return typeof value === 'string' ? value : ''
}

/**
 * Preserve unsaved form inputs.
 *
 * @param data - Current form data
 * @returns Draft with numeric inputs still stored as strings.
 */
export function readDraft(data: FormData) {
  return {
    series: field(data, 'series'),
    season: field(data, 'season'),
    episode: field(data, 'episode'),
    episodeEnd: field(data, 'episodeEnd'),
    episodeTitle: field(data, 'episodeTitle'),
    part: field(data, 'part'),
  }
}

/**
 * Convert form values to an annotation row.
 *
 * @param text - Original post text
 * @param data - Current form data
 * @returns Annotation row or undefined for an empty title or invalid episode range.
 */
export function readForm(text: string, data: FormData): Annotation | undefined {
  const series = field(data, 'series').trim()
  const episode = Number(data.get('episode')) || null
  const episodeEnd = Number(data.get('episodeEnd')) || null

  if (
    !series
    || (episodeEnd != null && (episode == null || episodeEnd <= episode))
  ) {
    return undefined
  }

  return {
    text,
    series,
    season: Number(data.get('season')) || null,
    episode,
    episodeEnd,
    episodeTitle: field(data, 'episodeTitle').trim() || null,
    part: field(data, 'part') || null,
  }
}

/**
 * Export saved annotations to titles.jsonl.
 *
 * @param records - Annotations keyed by post text
 */
export function download(records: Map<string, Annotation>) {
  const link = document.createElement('a')
  const lines = Array.from(records.values(), row => `${JSON.stringify(row)}\n`)

  link.href = URL.createObjectURL(
    new Blob(lines, { type: 'application/x-ndjson' }),
  )
  link.download = 'titles.jsonl'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
