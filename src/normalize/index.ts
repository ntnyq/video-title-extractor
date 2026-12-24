import { RE_EMBEDDED_EPISODE_CODE } from '../constants/episode.ts'
import {
  RE_AI_DRAMA_SYNOPSIS_NUMBER,
  RE_DRAMA_PIPE_NUMBER,
  RE_EXTENDED_CLIP_LABEL,
  RE_FINAL_HEADING_HINT,
  RE_HOLIDAY_SPECIAL,
  RE_LEADING_EDITION_BADGE,
  RE_QUOTED_DOWNLOAD_PROMPT,
  RE_QUOTED_SOURCE_REFERENCE,
  RE_REPEATED_DRAMA_TITLE,
  RE_SAME_AUTHOR_REFERENCE,
  RE_TITLE_REFERENCE_HINT,
  RE_TRAILING_FINALE_BADGE,
} from '../constants/post.ts'
import {
  RE_FULL_SERIES_PROMOTION,
  RE_MISSING_OPENING_TITLE_MARK,
  RE_PIPE_DELIMITED_SERIES_NAME,
  RE_SERIES_NAME_FIELD,
} from '../constants/series.ts'
import {
  normalizeBilingualTitle,
  normalizeTranslatedHeading,
} from './languages/bilingual.ts'
import {
  normalizeEnglishHeading,
  normalizeEnglishRelease,
} from './languages/en.ts'
import {
  normalizeJapaneseEpisodes,
  normalizeJapaneseSubtitle,
} from './languages/ja.ts'
import { markKoreanEpisode, normalizeSubtitledRelease } from './languages/ko.ts'
import { normalizeChineseHeading } from './languages/zh.ts'
import { markReleaseFields, normalizeReleaseFormat } from './release.ts'
import { normalizeSerialPost } from './serial.ts'
import { normalizeSharedPost } from './sharing.ts'
import { normalizeCollection, normalizeEpisodeHeading } from './title.ts'

/**
 * Apply serial and language rules before resolving title references.
 * @param text - Normalized post
 * @returns Post retaining titles, numbers, and release details
 */
export function normalizeHeadingContent(text: string) {
  // Process reposts and schedules before release titles to avoid rewriting bilingual names too early.
  const shared = normalizeSharedPost(normalizeSerialPost(text))
  const japanese = normalizeJapaneseEpisodes(shared)
  const translated = normalizeTranslatedHeading(
    normalizeEnglishHeading(japanese),
  )
  const collection = normalizeCollection(translated)
  const chinese = normalizeChineseHeading(markKoreanEpisode(collection))
  const subtitled = normalizeSubtitledRelease(normalizeEnglishRelease(chinese))
  const release = normalizeJapaneseSubtitle(subtitled)

  return normalizeBilingualTitle(normalizeEpisodeHeading(release))
}

/**
 * Merge repeated series markers and filter quotes embedded in sentences.
 * @param text - Heading after serial and language normalization
 * @returns Heading with title references resolved
 */
export function normalizeTitleReferences(text: string) {
  if (!RE_TITLE_REFERENCE_HINT.test(text)) {
    return text
  }

  let post = text

  // Check the current text because earlier replacements can change later title boundaries.
  if (post.includes('同作者')) {
    post = post.replace(RE_SAME_AUTHOR_REFERENCE, '同作者$2作品里')
  }

  if (post.includes('加长片段')) {
    post = post.replace(RE_EXTENDED_CLIP_LABEL, '$1加长内容')
  }

  if (post.includes('〖')) {
    post = post.replace(RE_REPEATED_DRAMA_TITLE, '《$1》')
  }

  if (post.includes('「')) {
    post = post
      .replace(RE_QUOTED_SOURCE_REFERENCE, ' ')
      .replace(RE_QUOTED_DOWNLOAD_PROMPT, ' ')
  }

  // Only a matching hashtag can confirm a missing opening title mark.
  if (!post.includes('》第')) {
    return post
  }

  const incomplete = RE_MISSING_OPENING_TITLE_MARK.exec(post)?.[1]

  if (incomplete !== undefined && post.includes(`#${incomplete}`)) {
    post = `《${post}`
  }

  return post
}

/**
 * Mark titles by release field, title reference, then number for subsequent parsing.
 * @param normalizedText - Post stripped of links and accounts
 * @returns Post retaining title boundaries and episode numbers
 */
export function normalizePostHeading(normalizedText: string) {
  const content = normalizeHeadingContent(markReleaseFields(normalizedText))
  const references = normalizeTitleReferences(content)

  return finalizeHeading(normalizeReleaseFormat(references))
}

/**
 * Resolve remaining title fields, edition badges and adjacent numbers in order.
 * @param text - Heading after release format normalization
 * @returns Heading ready for program detection and title masking
 */
export function finalizeHeading(text: string) {
  if (!RE_FINAL_HEADING_HINT.test(text)) {
    return text
  }

  let post = text.includes('|')
    ? text.replace(RE_PIPE_DELIMITED_SERIES_NAME, '《$1》')
    : text

  if (post.includes('〖')) {
    // A promotion can create the title marks needed to recognize edition badges.
    post = post
      .replace(RE_FULL_SERIES_PROMOTION, '《$1》全集 ')
      .replace(RE_LEADING_EDITION_BADGE, ' ')
      .replace(RE_TRAILING_FINALE_BADGE, '》 ')
  }

  if (post.includes('剧名')) {
    post = post.replace(RE_SERIES_NAME_FIELD, '《$1》')
  }

  // Field replacements may have introduced the closing title mark.
  if (post.includes('》')) {
    post = post
      .replace(RE_EMBEDDED_EPISODE_CODE, '《$1》EP$2')
      .replace(RE_DRAMA_PIPE_NUMBER, '》第$1集')
      .replace(RE_AI_DRAMA_SYNOPSIS_NUMBER, '》第$1集')
  }

  return post.includes('特辑')
    ? post.replace(RE_HOLIDAY_SPECIAL, ' 《$1》$2《')
    : post
}
