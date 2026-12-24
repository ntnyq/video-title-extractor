import { SEASON_JOINERS } from '../constants/context.ts'
import {
  RE_EPISODE,
  RE_SEASON,
  RE_TOTAL_EPISODES,
} from '../constants/episode.ts'
import {
  CURRENT_BROADCAST_LABELS,
  FULL_SEASON_LABELS,
  SUBTITLE_RELEASE_LABELS,
} from '../constants/japanese.ts'
import { RE_HASHTAG_NAME } from '../constants/post.ts'

/**
 * Split schedules by season and select the sole active season if episode numbers agree across seasons.
 * @param body - Post retaining title placeholders
 * @returns Text for number parsing and completion flag, retaining original conflicts if unresolved
 */
export function selectStreamingSeason(body: string) {
  const unresolved = {
    body,
    isCompleteSeason: false,
  }

  const seasons = [...body.matchAll(RE_SEASON)]

  const decision = checkSeasonList(body, seasons)

  if (decision === true) {
    return {
      body: body.replace(RE_SEASON, ''),
      isCompleteSeason: true,
    }
  }

  if (decision === false) {
    return unresolved
  }

  const segments = seasons.map((season, i) => {
    // Keep `全 N 话` as evidence of a complete series and exclude the total from episode conflicts.
    const text = body
      .slice(season.index, seasons[i + 1]?.index)
      .replaceAll(RE_TOTAL_EPISODES, total =>
        total.startsWith('全') && total.endsWith('話') ? '全話' : '',
      )
    const episodes = [...text.matchAll(RE_EPISODE)]

    return {
      season,
      text,
      episodes,
    }
  })
  const activeSegments = segments.filter(
    ({ text }) => text.includes('配信中') || text.includes('放送中'),
  )
  const selectedSegment = activeSegments[0]

  if (
    activeSegments.length !== 1
    || !selectedSegment
    || segments.some(
      item => item !== selectedSegment && item.episodes.length > 0,
    )
  ) {
    return unresolved
  }

  // Without episode numbers, require full-season availability to rule out limited single-episode replays.
  const context = body.slice(0, seasons[0]?.index) + selectedSegment.text

  if (
    !selectedSegment.episodes.length
    && !FULL_SEASON_LABELS.some(label => context.includes(label))
  ) {
    return unresolved
  }

  return {
    body: body.replace(RE_SEASON, (match, _, index) =>
      index === selectedSegment.season.index ? match : '',
    ),
    isCompleteSeason: selectedSegment.episodes.length === 0,
  }
}

/**
 * When no bracketed series is clear, add standalone hashtags and pre-episode titles alongside the original quotes.
 * @param body - Post with seasons and episode totals separated
 * @param titles - Original bracketed titles
 * @param episodeMarker - First episode number
 * @returns Additional release titles and optional episode titles
 */
export function findReleaseTitle(
  body: string,
  titles: string[],
  episodeMarker: RegExpExecArray | null,
) {
  if (episodeMarker?.[0].endsWith('話') !== true) {
    return undefined
  }

  const textBeforeEpisode = body.slice(0, episodeMarker.index).trim()
  const textAfterEpisode = body
    .slice(episodeMarker.index + episodeMarker[0].length)
    .trimStart()
  const tags = body.split(/\s+/u).filter(word => word.startsWith('#'))
  const tag = tags.length === 1 ? tags[0]?.slice(1) : undefined

  if (!titles.length) {
    return (
      findScheduledSeriesTag(textBeforeEpisode, textAfterEpisode, tag)
      ?? findUnquotedSeries(textBeforeEpisode, textAfterEpisode, tag)
    )
  }

  return findSeriesWithSubtitle(
    titles,
    textBeforeEpisode,
    textAfterEpisode,
    tag,
  )
}

/**
 * Require release context before adding pre-episode names to exclude program labels and generic hashtags.
 * @param titles - Quoted titles
 * @param textBeforeEpisode - Text before the episode number
 * @param textAfterEpisode - Text after the episode number
 * @param tag - Sole hashtag
 * @returns Series and episode titles
 */
function findSeriesWithSubtitle(
  titles: string[],
  textBeforeEpisode: string,
  textAfterEpisode: string,
  tag: string | undefined,
) {
  const title = titles[0]

  if (
    titles.length !== 1
    || title?.startsWith('「') !== true
    || !textAfterEpisode.startsWith('◆')
    || !SUBTITLE_RELEASE_LABELS.some(label => textAfterEpisode.includes(label))
  ) {
    return undefined
  }

  const series =
    tag ?? (!textBeforeEpisode.includes(' ') ? textBeforeEpisode : undefined)

  return series === undefined || series === ''
    ? undefined
    : { series, subtitle: title.slice(1, -1) }
}

/**
 * Handle hashtags after episode numbers and Japanese titles with embedded exclamation marks.
 * @param textBeforeEpisode - Text before the episode number
 * @param textAfterEpisode - Text after the episode number
 * @param tag - Sole hashtag
 * @returns Trailing hashtag or title with punctuation intact
 */
function findUnquotedSeries(
  textBeforeEpisode: string,
  textAfterEpisode: string,
  tag: string | undefined,
) {
  const published =
    textAfterEpisode.startsWith('公開です')
    || CURRENT_BROADCAST_LABELS.some(label => textAfterEpisode.includes(label))

  if (
    (!textBeforeEpisode
      || textBeforeEpisode.endsWith('にて')
      || textBeforeEpisode.endsWith('ついに'))
    && tag !== undefined
    && published
  ) {
    return {
      series: tag,
      subtitle: undefined,
    }
  }

  if (
    textBeforeEpisode.includes('!')
    && textAfterEpisode.includes('|')
    && textAfterEpisode.includes('公開中')
  ) {
    return {
      series: textBeforeEpisode,
      subtitle: undefined,
    }
  }

  return undefined
}

/**
 * Trim decorations from a standalone hashtag between the genre and platform schedule.
 * @param textBeforeEpisode - Schedule before the episode number
 * @param textAfterEpisode - Release details after the episode number
 * @param tag - Sole hashtag
 * @returns Candidates supported by an active broadcast
 */
function findScheduledSeriesTag(
  textBeforeEpisode: string,
  textAfterEpisode: string,
  tag: string | undefined,
) {
  // Strip trailing decorations even when a platform schedule separates the genre hashtag from the episode.
  if (
    tag !== undefined
    && textBeforeEpisode.includes('ドラマ')
    && textBeforeEpisode.includes('#')
    && (textAfterEpisode.includes('配信中')
      || textAfterEpisode.startsWith('配信開始'))
  ) {
    const series = RE_HASHTAG_NAME.exec(tag)?.[1]

    return series === undefined ? undefined : { series, subtitle: undefined }
  }

  return undefined
}

/**
 * Identify complete series available for free and exclude ambiguous or repeated season numbers.
 * @param body - Post with candidate titles masked
 * @param seasons - Season numbers in source order
 * @returns True for complete releases, false for conflicting seasons, otherwise continue parsing the schedule
 */
function checkSeasonList(body: string, seasons: RegExpExecArray[]) {
  // A complete release may omit its season when a later season is still in production.
  const [next] = seasons

  if (
    seasons.length === 1
    && next
    && body.slice(next.index + next[0].length).startsWith('の制作')
  ) {
    const prior = body.slice(0, next.index)

    if (
      prior.includes('無料公開中')
      && [...prior.matchAll(RE_TOTAL_EPISODES)].some(([total]) =>
        total.endsWith('話'),
      )
    ) {
      return true
    }
  }

  if (
    !seasons.length
    || seasons.slice(0, -1).some((season, i) =>
      SEASON_JOINERS.has(
        body
          .slice(season.index + season[0].length, seasons[i + 1]?.index)
          .trim()
          .toLowerCase(),
      ),
    )
    || new Set(seasons.map(item => item[1])).size !== seasons.length
  ) {
    return false
  }

  return undefined
}
