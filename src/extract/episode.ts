import {
  RE_CONTINUOUS_BROADCAST,
  RE_FREE_VIEWING_SUFFIX,
  RE_FUTURE_AVAILABILITY,
  RE_ONLINE_RELEASE_SUFFIX,
} from '../constants/context.ts'
import {
  RE_AMBIGUOUS_EPISODES,
  RE_BARE_EPISODE,
  RE_EPISODE,
  RE_EPISODE_PAIR_SEPARATOR,
  RE_EPISODE_PART,
  RE_EPISODE_TITLE,
  RE_POSSIBLE_EPISODE_MARKER,
  RE_SEASON,
  RE_SEASON_EPISODE_CODE,
  RE_TOTAL_EPISODES,
} from '../constants/episode.ts'
import { RE_DRAMA_LABEL, RE_LEADING_HASHTAG } from '../constants/post.ts'
import { normalizeEpisodeRange } from '../normalize/release.ts'
import type { EpisodeInfo, EpisodeNumbers } from '../types/episode.ts'
import { parseOptionalOrdinal } from '../utils/number.ts'

/**
 * Keep the global scan position private so other episode matchers always start at zero.
 */
const episodeScanner = new RegExp(RE_EPISODE)

/**
 * Separate episode totals from released episodes.
 * @param body - Post with quoted series titles masked
 * @param hasCompleteMarker - Whether the entire series is available
 * @returns Unique episode position and format features
 */
export function findEpisodeInfo(
  body: string,
  hasCompleteMarker: boolean,
): EpisodeInfo | undefined {
  if (hasAmbiguousEpisodeNumbers(body)) {
    return undefined
  }

  const numbering = separateSeason(body)

  if (!numbering) {
    return undefined
  }

  const { season, episodeText } = numbering
  const episodeMatches = resolveEpisodeMatches(episodeText)

  if (
    episodeMatches.length > 1
    && !repeatsEpisodeRange(episodeText, episodeMatches)
  ) {
    return undefined
  }

  const episodeMatch = episodeMatches[0]
  const {
    explicit: explicitEpisode,
    end: rawEpisodeEnd,
    season: rawSeason,
  } = readEpisodeCaptures(episodeMatch, season)
  const hasDramaLabel = RE_DRAMA_LABEL.test(body)
  const bareEpisodeMatch = hasDramaLabel
    ? findBareEpisode(episodeText, episodeMatch)
    : null
  const rawEpisode = explicitEpisode ?? bareEpisodeMatch?.[1]
  const episodeMarker = episodeMatch ?? bareEpisodeMatch

  const episodeNumbers = parseEpisodeNumbers(
    rawEpisode,
    rawEpisodeEnd,
    rawSeason,
    hasCompleteMarker,
  )

  if (!episodeNumbers) {
    return undefined
  }

  return {
    episodeText,
    episodeMarker,
    explicitEpisode,
    hasDramaLabel,
    bareEpisodeMatch,
    hasCompleteMarker,
    episodeNumbers,
  }
}

/**
 * Remove totals before separating season labels from the episode number.
 * @param body - Post with series names masked
 * @returns Episode text and optional season match, or undefined for conflicting seasons
 */
function separateSeason(body: string) {
  const text = body.replaceAll(RE_TOTAL_EPISODES, '')
  // Reuse the first match for removal and stop looking after a second season.
  const [season, conflict] = text.includes('季') ? text.matchAll(RE_SEASON) : []

  if (conflict) {
    return undefined
  }

  const withoutSeason = season
    ? text.slice(0, season.index) + text.slice(season.index + season[0].length)
    : text
  const episodeText = normalizeEpisodeRange(withoutSeason.trim())

  if (season && RE_SEASON_EPISODE_CODE.test(episodeText)) {
    return undefined
  }

  return {
    episodeText,
    season,
  }
}

/**
 * Validate number order and allow missing episode numbers only for complete series.
 *
 * @param rawEpisode - First episode
 * @param rawEpisodeEnd - Last episode
 * @param rawSeason - Season number
 * @param hasCompleteMarker - Whether a completion marker is present
 * @returns Validated numbers
 */
export function parseEpisodeNumbers(
  rawEpisode: string | undefined,
  rawEpisodeEnd: string | undefined,
  rawSeason: string | undefined,
  hasCompleteMarker: boolean,
): EpisodeNumbers | undefined {
  const episode = parseOptionalOrdinal(rawEpisode)
  const episodeEnd = parseOptionalOrdinal(rawEpisodeEnd)
  const season = parseOptionalOrdinal(rawSeason)

  if (
    [episode, episodeEnd, season].some(
      ordinal => ordinal !== null && !(ordinal > 0),
    )
  ) {
    return undefined
  }

  if (
    (episode === null && !hasCompleteMarker)
    || (episodeEnd !== null && episodeEnd <= (episode ?? 0))
  ) {
    return undefined
  }

  return {
    episode,
    episodeEnd,
    season,
  }
}

/**
 * Combine capture groups from Chinese and English episode patterns.
 *
 * @param episodeMatch - Episode match
 * @param seasonMatch - Chinese season match
 * @returns Raw numbers
 */
export function readEpisodeCaptures(
  episodeMatch?: RegExpMatchArray,
  seasonMatch?: RegExpMatchArray,
) {
  return {
    explicit: episodeMatch?.[1] ?? episodeMatch?.[4],
    end: episodeMatch?.[2] ?? episodeMatch?.[5],
    season: seasonMatch?.[1] ?? episodeMatch?.[3],
  }
}

/**
 * Recognize standalone two- or three-digit numbers only with a short drama tag.
 *
 * @param episodeText - Post without season numbers
 * @param episodeMatch - Explicit episode match, if available
 * @returns Position of the standalone number
 */
export function findBareEpisode(
  episodeText: string,
  episodeMatch?: RegExpMatchArray,
) {
  if (episodeMatch) {
    return null
  }

  // A synopsis number must immediately follow the leading tag. Keep offsets in the original text.
  const tag = RE_LEADING_HASHTAG.exec(episodeText)

  if (tag) {
    const marker = /\s+(0[1-9])(?=\s+\p{Script=Han})/uy

    marker.lastIndex = tag[0].length
    const match = marker.exec(episodeText)

    if (match) {
      return match
    }
  }

  return RE_BARE_EPISODE.exec(episodeText)
}

/**
 * Only accept adjacent part markers and text after a colon as episode details.
 *
 * @param episodeText - Post text
 * @param episodeMarker - Episode position
 * @returns Episode part and subtitle
 */
export function extractEpisodeDetails(
  episodeText: string,
  episodeMarker: RegExpExecArray | null,
) {
  const textAfterEpisode = episodeMarker
    ? episodeText.slice(episodeMarker.index + episodeMarker[0].length).trim()
    : ''
  const part = RE_EPISODE_PART.exec(textAfterEpisode)?.[1] ?? null
  const episodeTitle =
    RE_EPISODE_TITLE.exec(textAfterEpisode)?.[1]?.trim() ?? null

  return {
    part,
    episodeTitle,
  }
}

/**
 * Reject nonconsecutive lists and fractional episodes to avoid extracting a partial number.
 *
 * @param body - Post with titles masked
 * @returns Whether the numbering cannot be represented
 */
function hasAmbiguousEpisodeNumbers(body: string) {
  return RE_AMBIGUOUS_EPISODES.test(body)
}

/**
 * Check that repeated Chinese, English, and promotional references identify the same episode.
 *
 * @param episodeText - Post without seasons or references to earlier episodes
 * @returns First release match for duplicates or explicit prior episodes, otherwise all conflicts for fallback
 */
function resolveEpisodeMatches(episodeText: string) {
  // Check after season removal and range normalization, which can introduce episode markers.
  if (!RE_POSSIBLE_EPISODE_MARKER.test(episodeText)) {
    return []
  }

  // Exhaust the global pattern so the next post starts at offset zero.
  const episodeMatches: RegExpExecArray[] = []

  for (
    let match = episodeScanner.exec(episodeText);
    match;
    match = episodeScanner.exec(episodeText)
  ) {
    episodeMatches.push(match)
  }

  const firstMatch = episodeMatches[0]

  if (episodeMatches.length < 2 || !firstMatch) {
    return episodeMatches
  }

  const firstEpisodeKey = createEpisodeKey(firstMatch)
  const current = parseOptionalOrdinal(firstMatch[1])
  const released =
    current !== null
    && Number.isFinite(current)
    && firstMatch[2] === undefined
    && firstMatch[0].endsWith('集')
    && RE_ONLINE_RELEASE_SUFFIX.test(
      episodeText.slice(firstMatch.index + firstMatch[0].length),
    )

  if (
    episodeMatches.some(
      episodeMatch =>
        createEpisodeKey(episodeMatch) !== firstEpisodeKey
        && !(released && isReleaseNote(episodeText, episodeMatch, current)),
    )
  ) {
    return episodeMatches
  }

  return [firstMatch]
}

/**
 * Check whether two standalone EP codes repeat a consecutive Chinese release range in order.
 * @param text - Episode text with the original separators
 * @param matches - All episode markers in reading order
 * @returns Whether both endpoints agree without additional season or range markers
 */
function repeatsEpisodeRange(text: string, matches: RegExpExecArray[]) {
  const [range, start, end] = matches

  if (
    matches.length !== 3
    || !range
    || !start
    || !end
    || range[2] === undefined
  ) {
    return false
  }

  const first = parseOptionalOrdinal(range[1])
  const last = parseOptionalOrdinal(range[2])

  // A jump between codes leaves at least one episode in the advertised range unaccounted for.
  return (
    first !== null
    && last === first + 1
    && isStandaloneCode(start, first)
    && isStandaloneCode(end, last)
    && RE_EPISODE_PAIR_SEPARATOR.test(
      text.slice(start.index + start[0].length, end.index),
    )
  )
}

/**
 * Match an EP number without a season prefix or a second endpoint.
 * @param match - Captures from the episode scanner
 * @param expected - Numeric endpoint of the preceding range
 * @returns Whether the code identifies just the expected episode
 */
function isStandaloneCode(match: RegExpExecArray, expected: number) {
  return (
    match[3] === undefined
    && match[5] === undefined
    && Number(match[4]) === expected
  )
}

/**
 * Compare numeric values across formats while preserving seasons and range boundaries.
 *
 * @param episodeMatch - Single episode match
 * @returns Comparison key containing season, first episode, and last episode
 */
function createEpisodeKey(episodeMatch: RegExpMatchArray) {
  const {
    explicit: rawEpisode,
    end: rawEpisodeEnd,
    season: rawSeason,
  } = readEpisodeCaptures(episodeMatch)

  return [rawSeason, rawEpisode, rawEpisodeEnd]
    .map(parseOptionalOrdinal)
    .join('/')
}

/**
 * Identify catch-up offers and next-episode plot notes after a release announcement.
 * @param text - Post with episode offsets preserved
 * @param match - Number differing from the release announcement
 * @param current - Released episode number
 * @returns Whether this reference can be excluded from the release numbers
 */
function isReleaseNote(text: string, match: RegExpExecArray, current: number) {
  const episode = parseOptionalOrdinal(match[1])

  if (
    episode === null
    || !(episode > 0)
    || match[2] !== undefined
    || !match[0].endsWith('集')
  ) {
    return false
  }

  const after = text.slice(match.index + match[0].length)

  if (episode >= current) {
    return (
      episode === current + 1
      && text[match.index - 1] === '从'
      && RE_FUTURE_AVAILABILITY.test(after)
    )
  }

  return (
    RE_FREE_VIEWING_SUFFIX.test(after)
    || (text[match.index - 1] === '前' && RE_CONTINUOUS_BROADCAST.test(after))
  )
}
