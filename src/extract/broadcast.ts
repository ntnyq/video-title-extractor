import { RE_EPISODE, RE_SEASON } from '../constants/episode.ts'
import {
  RE_SERIES_TAG,
  SERIES_TAG_TRAILING_PUNCTUATION,
} from '../constants/post.ts'
import type { ParsedPostHeading, SeriesSources } from '../types/candidate.ts'
import type { EpisodeInfo } from '../types/episode.ts'
import { findReleaseTitle } from './roles.ts'
import { findTitleAfterLeadingEpisode } from './series.ts'

/**
 * Extract the hashtag before a season number when a season and arc separate the title and episode.
 * @param body - Post with title placeholders
 * @param titles - Titles enclosed in punctuation
 * @returns Series hashtag and episode title or undefined if either is missing
 */
function findSeriesTagBeforeSeason(body: string, titles: string[]) {
  if (titles.length !== 1 || titles[0]?.startsWith('「') !== true) {
    return undefined
  }

  const [season] = body.matchAll(RE_SEASON)
  const [episode] = body.matchAll(RE_EPISODE)

  if (
    !season
    || !episode
    || season.index >= episode.index
    || !body
      .slice(episode.index + episode[0].length)
      .trimStart()
      .startsWith('◆')
  ) {
    return undefined
  }

  const series = RE_SERIES_TAG.exec(body.slice(0, season.index))?.[1]

  return series === undefined
    ? undefined
    : { series, subtitle: titles[0].slice(1, -1) }
}

/**
 * Find the available subset of an earlier season in a new season announcement. Preserve conflicts if evidence is incomplete.
 * @param body - Post with normalized titles and numbers
 * @param titles - Distinct titles
 * @returns Text for number parsing. Scoring still uses the full post.
 */
export function normalizeCurrentBroadcast(body: string, titles: string[]) {
  if (titles.length !== 1 || !body.includes('配信中')) {
    return body
  }

  const upcomingSeasonMatch = findUpcomingSeason(body)

  if (!upcomingSeasonMatch) {
    return body
  }

  const episodes = [...body.matchAll(RE_EPISODE)]
  const [fullRange, activeRange] = episodes

  if (
    episodes.length !== 2
    || !fullRange
    || !activeRange
    || fullRange.index < upcomingSeasonMatch.index
    || !isActiveRange(body, fullRange, activeRange)
  ) {
    return body
  }

  return (
    body.slice(0, upcomingSeasonMatch.index) + body.slice(activeRange.index)
  )
}

/**
 * Check that the streaming range lies within the advertised range to avoid combining different shows.
 * @param body - Full numbering context
 * @param fullRange - Full season range
 * @param activeRange - Currently available range
 * @returns Whether the active range is valid
 */
function isActiveRange(
  body: string,
  fullRange: RegExpExecArray,
  activeRange: RegExpExecArray,
) {
  const start = Number(activeRange[1])
  const end = Number(activeRange[2] ?? activeRange[1])

  return (
    body
      .slice(activeRange.index + activeRange[0].length)
      .trimStart()
      .startsWith('(配信中)')
    && Number(fullRange[1]) > 0
    && Number(fullRange[1]) <= start
    && start <= end
    && end <= Number(fullRange[2])
  )
}

/**
 * Distinguish a fully available season from an upcoming one.
 * @param body - Post with season numbers
 * @returns New season offset for checking advertised and streaming ranges
 */
function findUpcomingSeason(body: string) {
  const seasons = [...body.matchAll(RE_SEASON)]
  const [currentSeasonMatch, upcomingSeasonMatch] = seasons

  if (
    seasons.length !== 2
    || !currentSeasonMatch
    || !upcomingSeasonMatch
    || !(Number(currentSeasonMatch[1]) < Number(upcomingSeasonMatch[1]))
    || !body
      .slice(currentSeasonMatch.index + currentSeasonMatch[0].length)
      .startsWith('全話配信')
    || !body
      .slice(upcomingSeasonMatch.index + upcomingSeasonMatch[0].length)
      .startsWith('放送に向けて')
  ) {
    return undefined
  }

  return upcomingSeasonMatch
}

/**
 * Add series names from hashtags supported by episode numbers.
 * @param titles - Bracketed candidate names
 * @param seriesTag - Hashtag adjacent to the episode number
 * @param episodeInfo - Post with episode offsets preserved
 * @returns Additional series names to rank
 */
function findTaggedSeries(
  titles: string[],
  seriesTag: string | undefined,
  episodeInfo: EpisodeInfo,
) {
  // Let the model compare an adjacent short hashtag with another season’s full title.
  const additionalSeries =
    titles.length === 1
    && episodeInfo.episodeMarker !== null
    && seriesTag !== undefined
    && titles.some(title => title.includes(seriesTag))
      ? seriesTag
      : undefined

  return titles.length
    ? additionalSeries
    : findTitleAfterLeadingEpisode(episodeInfo)
}

/**
 * Add titles from hashtags and broadcast details, retaining their episode titles.
 * @param head - Title placeholders and original candidates
 * @param episodeInfo - Normalized number offsets
 * @returns Series and episode titles for each candidate
 */
export function resolveSeriesSources(
  head: ParsedPostHeading,
  episodeInfo: EpisodeInfo,
): SeriesSources {
  const { episodeText, episodeMarker } = episodeInfo
  const textBeforeEpisode = episodeText.slice(0, episodeMarker?.index).trimEnd()
  const lineBeforeEpisode = textBeforeEpisode.slice(
    textBeforeEpisode.lastIndexOf('\n') + 1,
  )
  // Sentence punctuation after a hashtag belongs to the lead-in, not the tagged name.
  const tag = RE_SERIES_TAG.exec(lineBeforeEpisode)?.[1]
  const seriesTag =
    tag !== undefined && SERIES_TAG_TRAILING_PUNCTUATION.has(tag.slice(-1))
      ? tag.slice(0, -1)
      : tag
  const releaseTitle =
    findSeriesTagBeforeSeason(head.body, head.titles)
    ?? findReleaseTitle(
      episodeInfo.episodeText,
      head.titles,
      episodeInfo.episodeMarker,
    )
  const additionalSeries =
    releaseTitle?.series
    ?? findTaggedSeries(head.titles, seriesTag, episodeInfo)

  return {
    lineBeforeEpisode,
    seriesTag,
    additionalSeries,
    subtitle: releaseTitle?.subtitle,
  }
}
