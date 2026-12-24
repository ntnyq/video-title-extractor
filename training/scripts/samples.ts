import { readdirSync, readFileSync } from 'node:fs'

/**
 * List only direct JSONL children of the directory in ascending filename order.
 * @param group - Annotation purpose
 * @returns Paths relative to the project root
 */
export function listSampleFiles(
  group: 'train' | 'regression' | 'test' | 'diagnostic' | 'holdout',
) {
  const directory = `training/data/${group}`

  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.jsonl'))
    .map(entry => `${directory}/${entry.name}`)
    .toSorted()
}

/**
 * One video per row. A null series indicates expected fallback.
 */
export interface Sample {
  /**
   * Excerpt or synthetic post.
   */
  text: string
  /**
   * Expected series title.
   */
  series: string | null
  /**
   * First episode, optional for complete series.
   */
  episode?: number | null
  /**
   * Last episode in a collection.
   */
  episodeEnd?: number | null
  /**
   * Season number.
   */
  season?: number | null
  /**
   * Episode part.
   */
  part?: string | null
  /**
   * Check the episode title only when explicitly annotated.
   */
  episodeTitle?: string | null
}

/**
 * Read manual annotations and throw on malformed records.
 * @param filePath - JSONL file path
 * @returns Validated samples
 */
export function readSamples(filePath: string): Sample[] {
  return readFileSync(filePath, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(line => {
      const sample: unknown = JSON.parse(line)

      if (!isSample(sample)) {
        throw new Error(line)
      }

      return sample
    })
}

/**
 * Apply the input parser’s NFKC normalization to the expected series only.
 * Compare numbers and parts exactly and check episode titles only when annotated.
 * @param sample - Annotation
 * @param prediction - Model or rule output
 * @returns Whether all structured fields match exactly
 */
export function matchesSample(
  sample: Sample,
  prediction?: Omit<Sample, 'text'>,
) {
  if (
    (sample.series?.normalize('NFKC') ?? null) !== (prediction?.series ?? null)
    || (sample.episodeTitle !== undefined
      && sample.episodeTitle !== prediction?.episodeTitle)
  ) {
    return false
  }

  return (['episode', 'episodeEnd', 'season', 'part'] as const).every(
    field => (sample[field] ?? null) === (prediction?.[field] ?? null),
  )
}

/**
 * Validate required fields and optional numbers in imported data.
 * @param value - One JSON record
 * @returns Whether the record matches the training schema
 */
function isSample(value: unknown): value is Sample {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  if (!(
    'text' in value
    && typeof value.text === 'string'
    && value.text.trim()
  )) {
    return false
  }

  if (!(
    'series' in value
    && (value.series === null || typeof value.series === 'string')
  )) {
    return false
  }

  return Object.entries(value).every(([field, fieldValue]) => {
    if (fieldValue === null) {
      return true
    }

    if (field === 'episodeTitle') {
      return typeof fieldValue === 'string'
    }

    if (field === 'part') {
      return (
        typeof fieldValue === 'string'
        && ['上', '中', '下'].includes(fieldValue)
      )
    }

    return (
      !['episode', 'episodeEnd', 'season'].includes(field)
      || (Number.isInteger(fieldValue) && Number(fieldValue) > 0)
    )
  })
}
