import {
  RE_EPISODE,
  RE_JAPANESE_SERIES_NUMBER,
  RE_SEASON_LABEL,
  RE_SEASON_LABEL_HINT,
} from '../constants/episode.ts'
import { TODAY_RELEASE_LABELS, TODAY_MARKERS } from '../constants/japanese.ts'

/**
 * Normalize seasons after masking bracketed titles to preserve “Season” inside names.
 * @param body - Post with titles and quotes replaced
 * @returns Shared text for active season and number parsing
 */
export function normalizeSchedule(body: string) {
  if (!RE_SEASON_LABEL_HINT.test(body)) {
    return body
  }

  // English translations may repeat a season number, as in `第三季 (Damages Season 3)`.
  if (body.includes('集') && body.includes('季') && !body.includes('話')) {
    return body
  }

  return body
    .replace(RE_JAPANESE_SERIES_NUMBER, '第$1季')
    .replace(RE_SEASON_LABEL, '第$1季')
}

/**
 * Remove yesterday’s episode title before ranking today’s series candidates.
 * @param schedule - Original schedule with titles and quotes
 * @returns Yesterday’s number and quote removed only when the two releases are clearly separated
 */
export function removeYesterdayEpisode(schedule: string) {
  if (!schedule.includes('昨日')) {
    return schedule
  }

  const episodes = [...schedule.matchAll(RE_EPISODE)]
  const [previous, current] = episodes

  // Remove yesterday’s number only when both dates adjoin consecutive episodes and today’s episode is available.
  if (
    episodes.length !== 2
    || !previous
    || !current
    || !episodes.every(
      match => match[0].endsWith('話') && match[2] === undefined,
    )
    || Number(previous[1]) + 1 !== Number(current[1])
    || !schedule.slice(0, previous.index).trimEnd().endsWith('昨日')
    || !TODAY_RELEASE_LABELS.some(label =>
      schedule.slice(current.index).includes(label),
    )
  ) {
    return schedule
  }

  const textBetweenEpisodes = schedule.slice(
    previous.index + previous[0].length,
    current.index,
  )
  // Keep conflicts across seasons or works by removing only yesterday’s number and adjacent episode title.
  const textAfterSubtitle = stripLeadingSubtitle(textBetweenEpisodes)

  if (!TODAY_MARKERS.has(textAfterSubtitle.trim())) {
    return schedule
  }

  return (
    schedule.slice(0, previous.index).trimEnd().slice(0, -'昨日'.length)
    + schedule.slice(current.index)
  )
}

/**
 * Skip one Japanese quote next to the episode number.
 * @param textBetweenEpisodes - Text between episode numbers
 * @returns Remaining text for checking date boundaries
 */
function stripLeadingSubtitle(textBetweenEpisodes: string) {
  const end = textBetweenEpisodes.indexOf('」')

  return textBetweenEpisodes.startsWith('「') && end >= 0
    ? textBetweenEpisodes.slice(end + 1)
    : textBetweenEpisodes
}
