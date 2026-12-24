import { MAX_CANDIDATES, MAX_SERIES_LENGTH } from '../constants/config.ts'
import { RE_FIRST_EPISODE } from '../constants/episode.ts'
import {
  RE_DOWNLOAD_PROMPT,
  RE_OUTER_HASH,
  RE_TRAILING_COMMA,
} from '../constants/post.ts'
import {
  MIN_SERIES_HASHTAG_LENGTH,
  RE_ALTERNATE_UNIVERSE_LABEL,
  RE_BRACKETED_LABEL,
  RE_BRACKETED_NAME,
  RE_BRACKETED_NUMBER,
  RE_DRAMA_COLLECTION_SUFFIX,
  RE_EPISODE_RELEASE_NOTE,
  RE_GENERIC_SERIES_NAME,
  RE_HAN_CHARACTER,
  RE_INCOMPLETE_SERIES_NAME,
  RE_INVALID_PLAIN_NAME,
  RE_LETTER,
  RE_NAME_AFTER_PLACEHOLDER,
  RE_OPENING_BRACKET,
  RE_QUOTED_EP_HEADING,
  RE_RELEASE_LEAD_IN,
  RE_SERIES_FIELD_SEPARATORS,
  RE_SERIES_PREFIX,
  RE_SERIES_SUFFIX,
} from '../constants/series.ts'
import type {
  CandidateOptions,
  ParsedPostHeading,
  SeriesNameCandidate,
  SeriesOptions,
} from '../types/candidate.ts'
import type { EpisodeInfo } from '../types/episode.ts'

/**
 * Collect bracketed titles, hashtags, and pre-episode text, keeping program names and adjacent text for ranking.
 * @param head - Delimited names and their episode associations
 * @param options - Title sources, episode number, and length limits
 * @returns Candidates with boundary features
 */
export function collectSeriesNames(
  head: ParsedPostHeading,
  options: SeriesOptions,
) {
  const { sources, episodeInfo, maxSeriesLength } = options
  const { episodeMarker } = episodeInfo
  const { lineBeforeEpisode, seriesTag, additionalSeries: series } = sources
  const { titles, numberedTitle } = head
  const hasBracketedTitles = titles.length > 0
  const names = hasBracketedTitles
    ? titles.map(title => ({
        series: title.slice(1, -1).trim().replace(RE_OUTER_HASH, '').trim(),
        prefix: '',
        isLinkedToEpisode: numberedTitle === title,
        isCategoryPrefixStripped: false,
        usesBookTitleMarks: title.startsWith('《'),
        opening: title.charAt(0),
      }))
    : extractPlainSeriesNames(
        seriesTag ?? lineBeforeEpisode.replace(RE_TRAILING_COMMA, ''),
        options,
      )

  if (series !== undefined) {
    names.push({
      series,
      isLinkedToEpisode: false,
      prefix: '',
      isCategoryPrefixStripped: false,
      usesBookTitleMarks: false,
      opening: '#',
    })
  }

  // Score an unquoted title immediately after a program name alongside that name.
  const seriesAfterLabel =
    episodeMarker
    && titles.length === 1
    && RE_OPENING_BRACKET.test(titles[0] ?? '')
      ? readProgramWork(lineBeforeEpisode, maxSeriesLength)
      : undefined

  if (seriesAfterLabel !== undefined) {
    names.push({
      series: seriesAfterLabel,
      prefix: '',
      isLinkedToEpisode: true,
      isCategoryPrefixStripped: false,
      usesBookTitleMarks: false,
      opening: '',
    })
  }

  return names
}

/**
 * Read a work after a masked program label, excluding fan edits that describe an alternate universe.
 * @param line - Text preceding the episode
 * @param limit - Maximum series length in UTF-16 code units
 * @returns The adjacent work name or undefined for a setting label
 */
function readProgramWork(line: string, limit: number) {
  const name = RE_NAME_AFTER_PLACEHOLDER.exec(line)?.[1]

  return name !== undefined
    && name.length <= limit
    // Preserve all-capital work names such as BEAU after a program label.
    && !RE_ALTERNATE_UNIVERSE_LABEL.test(name)
    ? name
    : undefined
}

/**
 * Keep the full title and alternative starting points so the model can choose the prefix boundary.
 *
 * @param rawName - Hashtag or line before the episode number
 * @param options - Episode position and title length limits
 * @returns Distinct titles and their left contexts
 */
function extractPlainSeriesNames(
  rawName: string,
  options: Pick<SeriesOptions, 'episodeInfo' | 'maxSeriesLength'>,
): SeriesNameCandidate[] {
  const {
    episodeInfo: { episodeMarker },
    maxSeriesLength,
  } = options

  if (
    !episodeMarker
    // In `拍完短剧的第一集`, the prefix describes production.
    || RE_INCOMPLETE_SERIES_NAME.test(rawName)
    || RE_INVALID_PLAIN_NAME.test(rawName)
    // Removing an account mention can leave only a publishing phrase or genre tag.
    || RE_RELEASE_LEAD_IN.test(rawName)
  ) {
    return []
  }

  const line = rawName
    .replace(RE_SERIES_SUFFIX, '')
    .replace(/^[^\p{L}\d]*/u, '')
  const nameWithoutPrefix = line.replace(RE_SERIES_PREFIX, '')
  const names = new Set([line, nameWithoutPrefix])
  const containsHan = RE_HAN_CHARACTER.test(line)

  // Limit separators to the title length window to bound candidate counts in long sentences.
  for (const split of line.matchAll(RE_SERIES_FIELD_SEPARATORS)) {
    // Spaces in foreign titles usually separate words.
    if (!containsHan && !split[0].trim()) {
      continue
    }

    if (names.size >= MAX_CANDIDATES) {
      break
    }

    if (line.length - split.index - split[0].length <= maxSeriesLength) {
      names.add(line.slice(split.index + split[0].length))
    }
  }

  // An unquoted phrase such as `某种风格的动画` describes only the genre.
  return [...names]
    .filter(
      series =>
        isValidSeriesName(series, options) && !series.endsWith('風アニメ'),
    )
    .map(series => ({
      series,
      isLinkedToEpisode: false,
      usesBookTitleMarks: false,
      opening: '',
      isCategoryPrefixStripped:
        series === nameWithoutPrefix && nameWithoutPrefix !== line,
      prefix: line.slice(0, line.length - series.length),
    }))
}

/**
 * Exclude empty titles, oversized posts, and standalone promotional labels.
 *
 * @param series - Cleaned candidate title
 * @param options - Title length limits for candidate generation
 * @returns Whether to keep the candidate
 */
export function isValidSeriesName(
  series: string,
  options: Pick<CandidateOptions, 'maxSeriesLength'> = {},
) {
  return (
    series.length <= (options.maxSeriesLength ?? MAX_SERIES_LENGTH)
    && RE_LETTER.test(series)
    && !RE_DRAMA_COLLECTION_SUFFIX.test(series)
    && !RE_GENERIC_SERIES_NAME.test(series)
  )
}

/**
 * Isolate the scan position from other uses of the shared bracket pattern.
 */
const titleScanner = new RegExp(RE_BRACKETED_NAME)

/**
 * Skip category, part and release labels while preserving bracketed titles.
 *
 * @param text - Normalized post text
 * @returns Candidates with original punctuation
 */
export function findBracketedSeriesNames(text: string) {
  const matches: RegExpExecArray[] = []

  // Scan through the last match to reset the global pattern before the next post.
  for (
    let match = titleScanner.exec(text);
    match;
    match = titleScanner.exec(text)
  ) {
    const bracketedText = match[0]
    const innerText = bracketedText.slice(1, -1).trim()

    if (
      RE_BRACKETED_LABEL.test(innerText)
      // EP posts may put hotline numbers in square brackets.
      || (RE_BRACKETED_NUMBER.test(bracketedText)
        && RE_QUOTED_EP_HEADING.test(text))
    ) {
      continue
    }

    // Keep the note in the body so episode conflicts remain visible.
    if (
      RE_OPENING_BRACKET.test(bracketedText)
      && RE_EPISODE_RELEASE_NOTE.test(innerText)
      && RE_FIRST_EPISODE.test(text.slice(0, match.index))
    ) {
      continue
    }

    // Download instructions often share square brackets with titles. Preserve titles inside book title marks.
    if (
      !RE_OPENING_BRACKET.test(bracketedText)
      || !RE_DOWNLOAD_PROMPT.test(innerText)
    ) {
      matches.push(match)
    }
  }

  return matches
}

/**
 * For episode-first lines, verify the next phrase against a standalone hashtag to exclude plot text.
 *
 * @param episodeInfo - Number position, post text, and short drama flag
 * @returns Series matching the hashtag prefix
 */
export function findTitleAfterLeadingEpisode(episodeInfo: EpisodeInfo) {
  const { episodeMarker, episodeText, hasDramaLabel } = episodeInfo

  if (!hasDramaLabel || episodeMarker?.index !== 0) {
    return undefined
  }

  const words = episodeText.slice(episodeMarker[0].length).trim().split(/\s+/u)
  const first = words[0]

  return first !== undefined
    && words.some(
      word =>
        word.startsWith('#')
        && word.length >= MIN_SERIES_HASHTAG_LENGTH
        && first.startsWith(word.slice(1)),
    )
    ? first
    : undefined
}
