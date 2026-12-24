import { RE_EPISODE, RE_SEASON } from '../../../src/constants/episode'
import {
  findBareEpisode,
  parseEpisodeNumbers,
  readEpisodeCaptures,
} from '../../../src/extract/episode'
import type { Prediction } from '../types/annotations'

/**
 * Locate a standalone number matching the predicted episode.
 *
 * @param text - Original post text
 * @param prediction - Model prediction
 * @returns Start offset and length or undefined if absent.
 */
function bareRange(text: string, prediction: Prediction) {
  const match = findBareEpisode(text)
  const digits = match?.[1]

  if (match && digits !== undefined && Number(digits) === prediction.episode) {
    return {
      start: match.index + match[0].length - digits.length,
      length: digits.length,
    }
  }

  return undefined
}

/**
 * Highlight series and episode titles including paired title marks.
 *
 * @param normalized - Post text with full-width characters normalized
 * @param prediction - Model prediction
 * @param add - Callback that attempts to add a non-overlapping highlight
 */
function titles(
  normalized: string,
  prediction: Prediction,
  add: (start: number, length: number, kind: string) => boolean,
) {
  let offset = 0

  for (const kind of ['series', 'episodeTitle'] as const) {
    const value = prediction[kind]

    if (value == null || !value) {
      continue
    }

    const start = normalized.indexOf(value, offset)
    const position = start < 0 ? normalized.indexOf(value) : start
    const end = position + value.length

    offset = end

    if (
      position > 0
      && normalized[position - 1] === '《'
      && normalized[end] === '》'
    ) {
      add(position - 1, value.length + 2, kind)
    } else {
      add(position, value.length, kind)
    }
  }
}

/**
 * Look for a matching episode range before trying standalone numbers.
 *
 * @param normalized - Post text with full-width characters normalized
 * @param prediction - Model prediction
 * @param add - Callback that attempts to add a non-overlapping highlight
 */
function episode(
  normalized: string,
  prediction: Prediction,
  add: (start: number, length: number, kind: string) => boolean,
) {
  for (const match of normalized.matchAll(RE_EPISODE)) {
    const { explicit, end, season } = readEpisodeCaptures(match)
    const numbers = parseEpisodeNumbers(explicit, end, season, false)

    if (
      numbers?.episode === prediction.episode
      && numbers.episodeEnd === prediction.episodeEnd
      && add(match.index, match[0].length, 'episode')
    ) {
      return
    }
  }

  const bare = bareRange(normalized, prediction)

  if (bare) {
    add(bare.start, bare.length, 'episode')
  }
}

/**
 * Locate predicted titles, seasons, and episodes in the post.
 *
 * @param text - Original post text
 * @param prediction - Model prediction
 * @returns Non-overlapping highlights sorted by start offset.
 */
export function highlight(text: string, prediction: Prediction) {
  const normalized = text.replace(/[！-～]/g, char => char.normalize('NFKC'))
  const ranges: { start: number; end: number; kind: string }[] = []

  function add(start: number, length: number, kind: string) {
    const end = start + length

    if (
      start < 0
      || ranges.some(range => start < range.end && end > range.start)
    ) {
      return false
    }

    ranges.push({ start, end, kind })

    return true
  }

  titles(normalized, prediction, add)
  episode(normalized, prediction, add)

  for (const match of normalized.matchAll(RE_SEASON)) {
    if (
      prediction.season != null
      && parseEpisodeNumbers(undefined, undefined, match[1], true)?.season
        === prediction.season
    ) {
      add(match.index, match[0].length, 'episode')
    }
  }

  return ranges.toSorted((a, b) => a.start - b.start)
}
