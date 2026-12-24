import {
  RE_SERIES_DESCRIPTION,
  RE_TRAILING_GUEST_CREDIT,
} from '../constants/english-episode.ts'
import { RE_ENGLISH_EPISODE_MARKER } from '../constants/episode.ts'
import {
  RE_ART_STYLE_EPISODE,
  RE_CHINESE_EPISODE_TAIL,
  RE_DAILY_RELEASE_PLAN,
  RE_EPISODE_INTRO_ICON,
  RE_EPISODE_OF_LIVE_TITLE,
  RE_FUTURE_EPISODE_PROMISE,
  RE_JAPANESE_EPISODE_TAIL,
  RE_LATIN_JAPANESE_HEADING,
  RE_NUMBERED_TRAILER_PREFIX,
  RE_OTHER_EPISODE_HINT,
  RE_OTHER_EPISODE_NOTICE,
  RE_PINNED_EPISODE_WORD,
  RE_QUOTED_RELEASE_SUBTITLE,
  RE_REPEATED_JAPANESE_RELEASE,
  RE_TITLE_WITH_TAGS,
} from '../constants/pinned.ts'
import { RE_FINALE_FRACTION } from '../constants/release.ts'
import { stripArticle, withoutCast } from './languages/en.ts'

/**
 * Separate current releases from catch-up prompts and next-episode production updates.
 * @param text - Release post without links or accounts
 * @returns Post marking the current title and episode while retaining unexplained numbers
 */
export function normalizePinnedRelease(text: string) {
  if (text.includes('話')) {
    return normalizeJapanesePinnedRelease(text)
  }

  if (!RE_ENGLISH_EPISODE_MARKER.test(text)) {
    return text
  }

  // A finale can use an abbreviated EP label without the word “episode”.
  if (!RE_PINNED_EPISODE_WORD.test(text) && !text.includes(' THE FINALE')) {
    return text
  }

  // Only scan for an introductory emoji before a colon-delimited number.
  const heading = text.includes(':')
    ? text.replace(RE_EPISODE_INTRO_ICON, '')
    : text
  const release = heading
    // Keep preview numbers for other title checks when the notice supplies no title.
    .replace(RE_NUMBERED_TRAILER_PREFIX, '予告編 ')
    // With only an exclamation mark and no release verb, require uppercase to exclude full sentences.
    .replace(
      RE_EPISODE_OF_LIVE_TITLE,
      (match: string, number: string, title: string) =>
        // Leave generic introductions and incomplete guest credits for the episode parser.
        (match.endsWith('!') && title !== title.toUpperCase())
        || RE_SERIES_DESCRIPTION.test(title)
        || RE_TRAILING_GUEST_CREDIT.test(title)
          ? match
          : `《${stripArticle(withoutCast(title))}》第${number}集 `,
    )
    .replace(RE_QUOTED_RELEASE_SUBTITLE, '《$2》第$1集《$3》')
  const finale = release.includes(' THE FINALE')
    ? release.replace(RE_FINALE_FRACTION, '《$1》第$2集')
    : release

  const post = finale.replace(RE_ART_STYLE_EPISODE, '《$1》第$2集 ')

  return post.includes('》第')
    ? post
        // Exclude later requests and schedules only after identifying a full-episode title.
        .replace(
          RE_CHINESE_EPISODE_TAIL,
          (_, current: string, rest: string) =>
            current + rest.replace(RE_FUTURE_EPISODE_PROMISE, ' '),
        )
    : post
}

/**
 * Separate the Japanese release heading from repeated announcements and other episode notices.
 * @param text - Post containing a Japanese episode unit
 * @returns Post with the current release number retained
 */
function normalizeJapanesePinnedRelease(text: string) {
  // Keep the number next to the title when an opening announcement repeats it.
  let post = text.replace(RE_REPEATED_JAPANESE_RELEASE, '公開')

  if (RE_OTHER_EPISODE_HINT.test(post)) {
    post = post.replace(
      RE_JAPANESE_EPISODE_TAIL,
      (_, current: string, rest: string) =>
        current + rest.replace(RE_OTHER_EPISODE_NOTICE, ' '),
    )
  }

  if (post.includes('「')) {
    post = post.replace(RE_LATIN_JAPANESE_HEADING, '『$1』$2「')
  }

  if (post.startsWith('〖')) {
    post = post.replace(RE_TITLE_WITH_TAGS, '$2『$1』$3')
  }

  // Early releases may list total episodes, update frequency, and the actual EP number together.
  return post.includes('先行')
    ? post.replace(RE_DAILY_RELEASE_PLAN, '『$1』第$2話')
    : post
}
