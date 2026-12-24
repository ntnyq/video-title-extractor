import { RE_REPEATED_ANIME_HEADING } from '../constants/japanese.ts'
import { RE_NEXT_EPISODE_PROMPT } from '../constants/release.ts'
import {
  RE_BRACKETED_SERIAL_EPISODE,
  RE_BUSINESS_ANNOUNCEMENT,
  RE_CURLY_QUOTED_SERIAL,
  RE_DASHED_JAPANESE_HEADING,
  RE_DASHED_LATIN_TITLE,
  RE_DELIMITED_EP_HINT,
  RE_DUPLICATED_SERIAL_TITLE,
  RE_FRENCH_EPISODE,
  RE_ICON_SERIAL_EPISODE,
  RE_JAPANESE_EPISODE_NUMBER,
  RE_JAPANESE_SHORT_DRAMA_TITLE,
  RE_MULTILINGUAL_EPISODE_HINT,
  RE_QUOTED_SERIES_EPISODE,
  RE_REPEATED_PUBLICATION_NUMBER,
  RE_SERIAL_FOLLOWUP_HINT,
  RE_SERIAL_SEASON_CODE,
  RE_SERIAL_TITLE_HINT,
  RE_SPANISH_EPISODE,
  RE_UPPERCASE_ICON_TITLE,
  RE_UPPERCASE_SERIAL_TITLE,
} from '../constants/serial.ts'
import { RE_CORNER_QUOTE } from '../constants/series.ts'
import { normalizeAnnouncement } from './announcement.ts'
import { normalizeArchivePost } from './archive.ts'
import { normalizeFollowups } from './followups.ts'
import { normalizePinnedRelease } from './pinned.ts'
import { normalizePlatformPost } from './platform.ts'

/**
 * Identify the initial serial release title and retain other numbers for conflict detection.
 * @param text - Post without links and with full-width characters normalized
 * @returns Post ready for the shared episode parser
 */
export function normalizeSerialPost(text: string) {
  const post = normalizeArchivePost(
    normalizeAnnouncement(
      normalizeFollowups(normalizePinnedRelease(normalizePlatformPost(text))),
    ),
  )
    // Keep one copy when a series opens the sentence and repeats before the episode number.
    .replace(RE_DUPLICATED_SERIAL_TITLE, '《$1》')

  if (post.includes('話')) {
    return normalizeAnimePost(post)
  }

  if (!RE_MULTILINGUAL_EPISODE_HINT.test(post)) {
    return post
  }

  return normalizeEpisodePost(post)
}

/**
 * Move program episode numbers after the title and distinguish episode names from dialogue.
 * @param text - Post with Japanese episode numbers
 * @returns Post retaining distinct titles and subtitles
 */
function normalizeAnimePost(text: string) {
  const post = text
    // Prefer the number next to the series when the announcement repeats it.
    .replace(RE_REPEATED_PUBLICATION_NUMBER, '公開しました')
    .replace(RE_BRACKETED_SERIAL_EPISODE, '《$1》第$2集《$3》')
    .replace(RE_JAPANESE_SHORT_DRAMA_TITLE, '『$1』')
    .replace(RE_DASHED_JAPANESE_HEADING, '『$1』')
    .replace(RE_BUSINESS_ANNOUNCEMENT, ' ')

  // Require matching numbers before the program and subtitle to preserve conflicts.
  return post.replace(
    RE_REPEATED_ANIME_HEADING,
    (match, ...groups: string[]) => {
      const [episode, title, story = '', subtitle] = groups

      if (RE_JAPANESE_EPISODE_NUMBER.test(story)) {
        return match
      }

      return `《${title}》第${episode}集《${subtitle}》 ${story.replace(RE_CORNER_QUOTE, ' ')}`
    },
  )
}

/**
 * Remove clearly labeled future numbers only if the opening identifies the current episode.
 * @param text - Post with foreign episode numbers
 * @returns Post with the work enclosed in title marks
 */
function normalizeEpisodePost(text: string) {
  // Avoid scanning for uppercase titles and emoji boundaries without a separator before EP.
  const heading = RE_DELIMITED_EP_HINT.test(text)
    ? text.replace(RE_UPPERCASE_SERIAL_TITLE, '《$1》 ')
    : text
  const numbered = RE_SERIAL_TITLE_HINT.test(heading)
    ? heading
        .replace(RE_DASHED_LATIN_TITLE, '《$1》 ')
        .replace(RE_SERIAL_SEASON_CODE, '《$1》S$2E$3')
        .replace(RE_CURLY_QUOTED_SERIAL, '《$1》 ')
        .replace(RE_QUOTED_SERIES_EPISODE, '《$2》EP$1')
        .replace(RE_SPANISH_EPISODE, '《$1》EP$2')
    : heading
  const localized = numbered.includes('Épisode ')
    ? numbered.replace(RE_FRENCH_EPISODE, '《$1》EP$2')
    : numbered

  // Check the required literal before searching for emoji and title boundaries.
  const marked = localized.includes(': Episode ')
    ? localized.replace(RE_ICON_SERIAL_EPISODE, '《$1》EP$2')
    : localized

  const post = marked.includes(':')
    ? marked.replace(RE_UPPERCASE_ICON_TITLE, '《$1》$2')
    : marked

  if (!RE_SERIAL_FOLLOWUP_HINT.test(post)) {
    return post
  }

  return post.replace(RE_NEXT_EPISODE_PROMPT, (match, ...groups: string[]) => {
    const [marker, current, story, next, upcoming] = groups

    return Number(next ?? upcoming) === Number(current) + 1
      ? `${marker} ${story}`
      : match
  })
}
