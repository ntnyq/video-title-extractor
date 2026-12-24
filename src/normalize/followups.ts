import { RE_TRILINGUAL_EPISODE_RANGE } from '../constants/collection.ts'
import { RE_EP_FRAGMENT } from '../constants/episode.ts'
import {
  RE_ATTEMPT_COUNT,
  RE_BILINGUAL_FINALE,
  RE_BILINGUAL_PUBLICATION,
  RE_CAMERA_EPISODE_HEADING,
  RE_COMIC_ADAPTATION_TAG,
  RE_ENGLISH_FOLLOWUP_HINT,
  RE_ENGLISH_RELEASE_FIELD_HINT,
  RE_EPISODE_AND_FOLLOWUPS,
  RE_KATAKANA_AI_ANIME,
  RE_KOREAN_RELEASE_HEADING,
  RE_LIVE_PIPE_HEADING,
  RE_MISSED_EPISODE_PROMPT,
  RE_MULTILINGUAL_HEADING_HINT,
  RE_NEXT_DAY_BROADCAST,
  RE_NEXT_DAY_DROP,
  RE_PIPE_AFTER_FULL_STOP,
  RE_QUOTED_CHARGE,
  RE_QUOTED_EPISODE_REFERENCE,
  RE_QUOTED_LIVE_SERIES,
  RE_QUOTED_NUMBERED_SUBTITLE,
  RE_REPEATED_PIPE_EPISODE,
  RE_SHARE_FOR_EPISODE,
  RE_WATCH_AFTER_EPISODE_TOTAL,
  RE_WATCH_EPISODE_LINK,
} from '../constants/followups.ts'

/**
 * Merge multilingual duplicates and separate current releases from catch-up notices and requests.
 * @param text - Post after link removal
 * @returns Post retaining distinct release numbers and body text
 */
export function normalizeFollowups(text: string) {
  // A pipe after a Chinese full stop can introduce an English title without a CJK episode unit.
  const post = RE_MULTILINGUAL_HEADING_HINT.test(text)
    ? normalizeMultilingualHeadings(text)
    : text

  if (!RE_EP_FRAGMENT.test(text)) {
    return post
  }

  const release = RE_ENGLISH_RELEASE_FIELD_HINT.test(post)
    ? post
        .replace(RE_LIVE_PIPE_HEADING, '. 《$1》第$2集')
        .replace(RE_REPEATED_PIPE_EPISODE, '《$2》第$1集')
        .replace(RE_QUOTED_LIVE_SERIES, '《$2》第$1集 is live')
        .replace(RE_WATCH_AFTER_EPISODE_TOTAL, '《$3》第$1集 $2')
    : post

  return RE_ENGLISH_FOLLOWUP_HINT.test(release)
    ? normalizeEnglishFollowups(release)
    : release
}

/**
 * Resolve repeated numbers across languages before processing English follow-ups.
 * @param text - Post with a multilingual heading marker
 * @returns Post with repeated episode labels merged
 */
function normalizeMultilingualHeadings(text: string) {
  let heading = text

  if (heading.includes('🎬')) {
    heading = heading.replace(RE_CAMERA_EPISODE_HEADING, '《$2》第$1集 ')
  }

  // Both endpoints must agree across all three languages.
  if (heading.includes('同人作品')) {
    heading = heading.replace(
      RE_TRILINGUAL_EPISODE_RANGE,
      '《$1》第$3到第$4集 $2 $5 $6',
    )
  }

  if (heading.includes('화 공개')) {
    heading = heading.replace(RE_KOREAN_RELEASE_HEADING, '《$1》第$2集 공개')
  }

  if (heading.includes('話:')) {
    heading = heading.replace(RE_QUOTED_NUMBERED_SUBTITLE, '《$1》第$2集《$3》')
  }

  if (heading.includes('。|')) {
    heading = heading.replace(RE_PIPE_AFTER_FULL_STOP, '。《$1》第$2集')
  }

  if (heading.includes('AIアニメ')) {
    heading = heading.replace(RE_KATAKANA_AI_ANIME, '《$1》第$2集')
  }

  if (heading.includes('回の')) {
    heading = heading.replace(RE_ATTEMPT_COUNT, '$1の')
  }

  // Every remaining rule requires a Japanese episode unit.
  return heading.includes('話') ? normalizeJapaneseFollowups(heading) : heading
}

/**
 * Keep the release number when later Japanese text cites another episode or broadcast.
 * @param text - Heading containing a Japanese episode unit
 * @returns Post with the current release distinguished from other references
 */
function normalizeJapaneseFollowups(text: string) {
  let heading = text

  if (heading.includes('全')) {
    heading = heading
      .replace(RE_QUOTED_CHARGE, ' ')
      .replace(RE_BILINGUAL_PUBLICATION, '《$2》第$1集')
  }

  if (heading.startsWith('〖第')) {
    heading = heading.replace(RE_COMIC_ADAPTATION_TAG, '《$4》第$1集《$2》 $3')
  }

  // Avoid searching the rest of every episode line when no quoted episode is referenced.
  const post = heading.includes('話は引用')
    ? heading.replace(RE_QUOTED_EPISODE_REFERENCE, '$1$2往期')
    : heading

  return post
    .replace(RE_NEXT_DAY_BROADCAST, '$1$2明日から')
    .replace(RE_BILINGUAL_FINALE, '第$1話')
}

/**
 * Remove episode numbers from English catch-up requests after the main release.
 * @param post - Post with multilingual episode labels normalized
 * @returns Post retaining the first release number and any unrelated numbers
 */
function normalizeEnglishFollowups(post: string) {
  return post.replace(
    RE_EPISODE_AND_FOLLOWUPS,
    (_, heading: string, tail: string) =>
      heading
      + tail
        .replace(RE_MISSED_EPISODE_PROMPT, 'Missed:')
        .replace(RE_WATCH_EPISODE_LINK, 'Watch at')
        .replace(RE_SHARE_FOR_EPISODE, 'share')
        .replace(RE_NEXT_DAY_DROP, 'next release'),
  )
}
