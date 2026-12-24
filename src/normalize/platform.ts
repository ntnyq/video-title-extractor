import { RE_UPCOMING_EPISODE } from '../constants/context.ts'
import {
  RE_CHINESE_EPISODE_LINE,
  RE_CREDITED_EPISODE_TITLE,
  RE_EXCLUSIVE_PLATFORM_TITLE,
  RE_ICON_EPISODE_TITLE,
  RE_PLATFORM_ACTION_HINT,
  RE_PLATFORM_EPISODE_HINT,
  RE_PLATFORM_RELEASE_HEADING,
  RE_REPEATED_DROP_NUMBER,
  RE_UPPERCASE_EPISODE_OF,
  RE_UPPERCASE_EPISODE_TITLE,
  RE_WATCH_FROM_EPISODE,
} from '../constants/platform.ts'
import { RE_EPISODE_PART_FRACTION } from '../constants/release.ts'

/**
 * Locate titles in serial posts with platform promotions, production credits, or catch-up links.
 * @param text - Post stripped of accounts and links
 * @returns Post retaining independent numbers for conflict checks
 */
export function normalizePlatformPost(text: string) {
  if (!RE_PLATFORM_EPISODE_HINT.test(text)) {
    return text
  }

  let post = RE_PLATFORM_ACTION_HINT.test(text) ? normalizePlayback(text) : text

  // Only the title patterns require these exact spellings. EP codes can still mark playback instructions.
  if (post.includes('Episode ') || post.includes('Ep. ')) {
    post = post
      .replace(RE_CREDITED_EPISODE_TITLE, '《$2》第$1集 ')
      .replace(RE_UPPERCASE_EPISODE_OF, '《$2》第$1集')
      .replace(RE_EXCLUSIVE_PLATFORM_TITLE, '《$1》第$2集')
      .replace(RE_PLATFORM_RELEASE_HEADING, '$1《$2》第$3集')
      .replace(RE_UPPERCASE_EPISODE_TITLE, '《$1》第$2集')
      .replace(RE_ICON_EPISODE_TITLE, '《$1》第$2集')
  }

  if (!post.includes('》第')) {
    return post
  }

  // The opening sentence and playback link may repeat an episode. Keep differing numbers separate.
  return post
    .replace(RE_REPEATED_DROP_NUMBER, 'just dropped')
    .replace(
      RE_CHINESE_EPISODE_LINE,
      (_, heading: string, tail: string) =>
        heading + tail.replace(RE_UPCOMING_EPISODE, 'next episode'),
    )
}

/**
 * Remove playback pointers before resolving numbered parts and their repeated totals.
 * @param text - Platform post containing a playback or part marker
 * @returns Post with confirmed part numbers converted to episode numbers
 */
function normalizePlayback(text: string) {
  return (
    text
      // Playback instructions specify where to start and may refer to another episode.
      .replace(RE_WATCH_FROM_EPISODE, 'Watch from the start')
      // Treat part numbers as episodes only when explicitly labeled as such.
      .replace(
        RE_EPISODE_PART_FRACTION,
        (
          match,
          ...groups: [string, string, string, string, number, string]
        ) => {
          const [title, current, total, rest] = groups

          if (Number(current) > Number(total)) {
            return match
          }

          // Remove repeated fractions only when both numerator and denominator match the heading.
          const repeated = new RegExp(`\\bPart ${current} of ${total}\\b`, 'iu')

          return `《${title}》第${current}集${rest.replace(repeated, '')}`
        },
      )
  )
}
