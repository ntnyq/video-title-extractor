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
 * Check a season or episode number without coercing JSON strings.
 * @param value - Non-null annotation field
 * @returns Whether the number is a positive safe integer
 */
function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/**
 * Check that a JSON value supports named annotation fields.
 * @param value - Parsed JSON value
 * @returns Whether the value is a JSON object
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Check a title or post without modifying the original string.
 * @param value - Text field from the annotation
 * @returns Whether the field contains non-whitespace text
 */
function isNonBlank(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * Validate the season independently of the episode or range.
 * @param season - Optional season number
 * @param episode - Optional first episode
 * @param episodeEnd - Optional last episode
 * @returns Whether all numbers are valid and any range is strictly increasing
 */
function hasValidNumbers(
  season: unknown,
  episode: unknown,
  episodeEnd: unknown,
) {
  if (season != null && !isPositiveInteger(season)) {
    return false
  }

  if (episode == null) {
    return episodeEnd == null
  }

  return (
    isPositiveInteger(episode)
    && (episodeEnd == null
      || (isPositiveInteger(episodeEnd) && episodeEnd > episode))
  )
}

/**
 * Validate annotation fields while allowing unrelated source metadata.
 * @param value - One JSON record
 * @returns Whether the record matches the training schema
 */
function isSample(value: unknown): value is Sample {
  if (!isRecord(value) || !isNonBlank(value['text'])) {
    return false
  }

  const { series, season, episode, episodeEnd, part, episodeTitle } = value

  if (series === null) {
    return [season, episode, episodeEnd, part, episodeTitle].every(
      field => field == null,
    )
  }

  return (
    isNonBlank(series)
    && hasValidNumbers(season, episode, episodeEnd)
    && (episodeTitle == null || isNonBlank(episodeTitle))
    && (part == null || ['上', '中', '下'].some(marker => marker === part))
  )
}
