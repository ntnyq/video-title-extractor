import { RE_HASHTAG } from '../constants/post.ts'
import {
  RE_ANOTHER_EPISODE_NOTICE,
  RE_BRACKETED_DRAMA_EPISODE,
  RE_DOWNLOAD_EPISODE_SUFFIX,
  RE_DRAMA_CATEGORY_TAGS,
  RE_ENGLISH_KOREAN_TITLE,
  RE_HYPHENATED_EPISODE_UPDATE,
  RE_PER_EPISODE_DURATION,
  RE_PROFILE_QUOTED_DIALOGUE,
  RE_PUNCTUATED_EP_HINT,
  RE_QUOTED_AI_SERIES,
  RE_SERIAL_RANGE_SUFFIX,
  RE_SHARED_POST_HINT,
  RE_SQUARE_BRACKETED_DRAMA,
  RE_UNDERSCORE_EPISODE_PART,
} from '../constants/sharing.ts'

/**
 * Process brackets, dialogue, and part markers in shared posts while keeping other works’ numbers.
 * @param text - Unicode-normalized post without links
 * @returns Post with series and episode separated
 */
export function normalizeSharedPost(text: string) {
  // Punctuated EP hashtags are independent of the title and duration rules.
  if (!RE_SHARED_POST_HINT.test(text)) {
    return markSharedTags(text)
  }

  const post = text
    .replace(RE_SERIAL_RANGE_SUFFIX, '》第$1-$2集连载')
    // Require both a download link and comic drama tag for a bare single digit.
    .replace(RE_DOWNLOAD_EPISODE_SUFFIX, '》第$1集')
    .replace(RE_ANOTHER_EPISODE_NOTICE, '更新')
    .replace(RE_SQUARE_BRACKETED_DRAMA, '《$1》')
    .replace(RE_BRACKETED_DRAMA_EPISODE, '《$1》$2')
    .replace(RE_UNDERSCORE_EPISODE_PART, '$1($2)')
    .replace(RE_PROFILE_QUOTED_DIALOGUE, '$1 ')
    .replace(RE_QUOTED_AI_SERIES, '《$1》')
    // Ignore numbers describing the duration of each episode.
    .replace(RE_PER_EPISODE_DURATION, 'は毎話数分の')
    .replace(RE_DRAMA_CATEGORY_TAGS, '$1《$2》')

  return markSharedTags(post)
}

/**
 * Verify attached EP numbers and bilingual titles against repeated hashtags to exclude introductory text.
 * @param text - Post after processing parts and paired punctuation
 * @returns Post marking titles confirmed by hashtags
 */
function markSharedTags(text: string) {
  // Both title patterns require an EP- or EP. marker before hashtag verification.
  if (!text.includes('#') || !RE_PUNCTUATED_EP_HINT.test(text)) {
    return text
  }

  const tags = new Set(text.match(RE_HASHTAG))

  return text
    .replace(
      RE_HYPHENATED_EPISODE_UPDATE,
      (match, title: string, number: string) =>
        tags.has(`#${title}`) ? `《${title}》EP${number}` : match,
    )
    .replace(
      RE_ENGLISH_KOREAN_TITLE,
      (match, english: string, korean: string) =>
        tags.has(`#${english.replaceAll(' ', '')}`)
        && tags.has(`#${korean.replaceAll(' ', '')}`)
          ? ` 《${english}》`
          : match,
    )
}
