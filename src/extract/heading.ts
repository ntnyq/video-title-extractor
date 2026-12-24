import { MAX_CANDIDATES } from '../constants/config.ts'
import {
  RE_BRACKETED_EPISODE_TITLE,
  RE_NUMBERED_TITLE_SUFFIX,
} from '../constants/episode.ts'
import {
  RE_ADJACENT_TITLE_MARKS,
  RE_COORDINATED_TITLE,
  RE_OPENING_BRACKET,
  RE_OPENING_CORNER_QUOTE,
} from '../constants/series.ts'
import { normalizePostHeading } from '../normalize/index.ts'
import { markProgramTitle } from '../normalize/program.ts'
import type { ParsedPostHeading } from '../types/candidate.ts'
import { isExcludedVideo } from '../utils/text.ts'
import { findBracketedSeriesNames } from './series.ts'

/**
 * Identify series and episode titles while retaining genuine title conflicts.
 *
 * @param normalizedText - Normalized post
 * @returns Masked post, titles in source order, and episode title
 */
export function parsePostHeading(
  normalizedText: string,
): ParsedPostHeading | undefined {
  return maskHeadingTitles(
    markProgramTitle(normalizePostHeading(normalizedText)),
  )
}

/**
 * Resolve bracketed titles after all language and program rules have run.
 * @param text - Heading with standardized title and episode markers
 * @returns Masked body and title associations, or undefined on conflict
 */
export function maskHeadingTitles(text: string): ParsedPostHeading | undefined {
  const matches = findBracketedSeriesNames(text)
  const first = matches[0]?.[0]

  if (first === undefined) {
    return {
      body: text,
      titles: [],
      subtitle: null,
      numberedTitle: undefined,
    }
  }

  if (matches.length === 1) {
    const masked = text.replaceAll(first, '◆')

    // A filtered label can still be a subtitle. Only reuse the mask if nothing must be removed first.
    if (!RE_BRACKETED_EPISODE_TITLE.test(masked)) {
      return {
        body: masked,
        titles: [first],
        subtitle: null,
        numberedTitle: undefined,
      }
    }
  }

  return resolveHeadingTitles(text, matches)
}

/**
 * Resolve duplicate titles and conflicts using every occurrence in source order.
 * @param text - Heading before any title has been masked
 * @param matches - All accepted bracketed occurrences, including duplicates
 * @returns Masked heading or undefined when the titles cannot be disambiguated
 */
function resolveHeadingTitles(
  text: string,
  matches: RegExpExecArray[],
): ParsedPostHeading | undefined {
  const names = [...new Set(matches.map(match => match[0]))]

  if (names.length > MAX_CANDIDATES) {
    return undefined
  }

  const subtitle = findSubtitle(text, names)
  const titles = names.filter(
    name => subtitle === null || name !== `《${subtitle}》`,
  )

  const numberedTitle =
    titles.length > 1 ? findNumberedTitle(text, matches) : undefined

  if (titles.length > 1 && numberedTitle === undefined) {
    return undefined
  }

  let body = subtitle === null ? text : text.replaceAll(`《${subtitle}》`, '')

  for (const title of titles) {
    body = body.replaceAll(title, '◆')
  }

  return {
    body,
    titles,
    subtitle,
    numberedTitle,
  }
}

/**
 * Read the subtitle after the title next to the episode number. The first bracketed name may denote a program.
 *
 * @param text - Post retaining title punctuation
 * @param names - Distinct bracketed names
 * @returns Episode subtitle or null if absent
 */
function findSubtitle(text: string, names: string[]) {
  let subtitle: string | null = null

  for (const name of names) {
    subtitle =
      RE_BRACKETED_EPISODE_TITLE.exec(text.replaceAll(name, '◆'))?.[1] ?? null

    if (subtitle !== null) {
      break
    }
  }

  return subtitle
}

/**
 * Determine which title each episode number belongs to.
 *
 * @param text - Release post retaining title punctuation
 * @param matches - Paired delimiters and contents in source order
 * @returns Adjacent title, null for a program and work without an adjacent number, or undefined on conflict
 */
function findNumberedTitle(text: string, matches: RegExpExecArray[]) {
  // Check for trailers and behind-the-scenes clips before masking promotional tags.
  if (isExcludedVideo(text)) {
    return undefined
  }

  let numberedTitle: string | undefined

  for (const match of matches) {
    const title = match[0]
    const tail = text.slice(match.index + title.length)
    const episode = RE_NUMBERED_TITLE_SUFFIX.exec(tail)

    if (!episode) {
      continue
    }

    // Fall back when two series have separate numbers or share one number.
    if (
      (numberedTitle !== undefined && numberedTitle !== title)
      || RE_ADJACENT_TITLE_MARKS.test(text.slice(0, match.index + 1))
      || RE_COORDINATED_TITLE.test(tail.slice(episode[0].length))
    ) {
      return undefined
    }

    numberedTitle = title
  }

  // Keep program and work titles for scoring when a full release or range lacks an adjacent number.
  return numberedTitle ?? (hasSingleWork(matches) ? null : undefined)
}

/**
 * Distinguish program and platform labels beside one work from separate works.
 *
 * @param matches - Delimited titles in source order
 * @returns Whether a single work has only square-bracket labels or a double-quoted Japanese title has only single-quoted dialogue alongside it
 */
function hasSingleWork(matches: RegExpExecArray[]) {
  const works = matches.filter(match => !RE_OPENING_BRACKET.test(match[0]))

  return (
    works.length === 1
    || (works.filter(match => match[0].startsWith('『')).length === 1
      && works.every(match => RE_OPENING_CORNER_QUOTE.test(match[0])))
  )
}
