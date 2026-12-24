import {
  RE_FIRST_EPISODE,
  RE_PROGRAM_EPISODE_HINT,
  RE_PROGRAM_SEASON_HINT,
  RE_SEASON,
} from '../constants/episode.ts'
import { RE_BRACKETED_NAME, RE_LETTER } from '../constants/series.ts'
import { markEnglishEpisode, splitShortSeason } from './languages/en.ts'
import { leadingEpisode } from './languages/english-episode.ts'
import { normalizeSchedule } from './schedule.ts'

/**
 * Move trailing season numbers outside quotes and keep names with text after the season intact.
 * @param title - Candidate including outer punctuation
 * @returns Separated number for cross-season conflict checks
 */
function splitSeasonSuffix(title: string) {
  // Season suffixes use 季, Japanese シリーズ or シーズン, or an English S code or label.
  if (!RE_PROGRAM_SEASON_HINT.test(title)) {
    return title
  }

  const inner = title.slice(1, -1).trim()
  const short = splitShortSeason(inner)
  const normalized =
    short.season && short.name
      ? short.name + short.season
      : normalizeSchedule(inner)
  const seasons = [...normalized.matchAll(RE_SEASON)]
  const first = seasons[0]
  const last = seasons.at(-1)

  if (!first || !last || !normalized.endsWith(last[0])) {
    return title
  }

  const name = normalized.slice(0, first.index).trimEnd()

  if (!name) {
    return normalized
  }

  return seasons.length === 1 && RE_LETTER.test(name)
    ? title.charAt(0) + name + title.slice(-1) + first[0]
    : title
}

/**
 * Use hashtags before platform names, genre labels, or paired decorations to delimit Japanese titles.
 * @param before - Text before the first episode number
 * @returns Contiguous text usable as a standalone title
 */
function findJapaneseSeriesName(before: string) {
  const platform = before.indexOf('〖')

  if (
    before.startsWith('#')
    && platform > 0
    && before.slice(platform).includes('配信中')
  ) {
    const name = before.slice(1, platform).trim()

    return name.includes('#') ? undefined : name
  }

  if (before.startsWith('アニメ') && before.endsWith('の')) {
    return before.slice('アニメ'.length, -1)
  }

  return findDecoratedTitle(before)
}

/**
 * Extract text only between matching icons before the genre.
 * @param before - Text preceding the episode number
 * @returns Full title between icons or undefined without paired boundaries
 */
function findDecoratedTitle(before: string) {
  if (before.endsWith('ショートドラマ')) {
    const heading = before.slice(0, -'ショートドラマ'.length).trimEnd()
    const end = Array.from(heading).at(-1)

    if (end !== undefined && /\p{Extended_Pictographic}/u.test(end)) {
      const start = heading.lastIndexOf(end, heading.length - end.length - 1)

      if (start >= 0) {
        return heading.slice(start + end.length, -end.length)
      }
    }
  }

  return undefined
}

/**
 * Separate seasons, genres, and platform notes before masking bracketed text.
 * @param text - Post after standard title normalization
 * @returns Titles for candidate ranking and number parsing
 */
export function markProgramTitle(text: string) {
  const post = text.replaceAll(RE_BRACKETED_NAME, splitSeasonSuffix)

  // Only EP and 話 can change a program title. Keep first-match precedence when either is present.
  if (!RE_PROGRAM_EPISODE_HINT.test(post)) {
    return post
  }

  const episode = RE_FIRST_EPISODE.exec(post)

  if (episode?.[4] !== undefined && episode[3] === undefined) {
    // After rewriting episode-first text, move embedded season numbers outside the title marks as usual.
    const leading = leadingEpisode(post, episode)

    return leading !== undefined
      ? leading.replaceAll(RE_BRACKETED_NAME, splitSeasonSuffix)
      : markEnglishEpisode(post, episode)
  }

  if (episode?.[0].endsWith('話') !== true) {
    return post
  }

  return markJapaneseProgram(post, episode.index)
}

/**
 * Enclose a Japanese series name only when the first episode ends with 話.
 * @param post - Post with season suffixes separated
 * @param index - Start of the first episode marker
 * @returns Post with the Japanese series name marked when eligible
 */
function markJapaneseProgram(post: string, index: number) {
  const before = post.slice(0, index).trimEnd()
  const series = findJapaneseSeriesName(before)

  if (
    series === undefined
    || series.length === 0
    || series.match(RE_BRACKETED_NAME)
  ) {
    return post
  }

  return before.replace(series, () => `『${series}』`) + post.slice(index)
}
