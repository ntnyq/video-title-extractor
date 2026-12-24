import {
  RE_DASHED_KOREAN_EPISODE,
  RE_ENGLISH_SUBTITLE_LABEL,
  RE_SUBTITLED_KOREAN_TITLE,
} from '../../constants/korean.ts'
import { RE_HASHTAG } from '../../constants/post.ts'

/**
 * Korean titles must match the hashtag exactly after removing word spaces.
 * @param text - Post with links removed
 * @returns Standardized Korean episode numbers confirmed by hashtags
 */
export function markKoreanEpisode(text: string) {
  if (!text.includes('#AI드라마')) {
    return text
  }

  const tags = new Set(text.match(RE_HASHTAG))

  return text.replace(
    RE_DASHED_KOREAN_EPISODE,
    (match, title: string, episode: string) =>
      tags.has(`#${title.replaceAll(' ', '')}`)
        ? `《${title.trim()}》第${episode}集`
        : match,
  )
}

/**
 * Identify Korean titles with English subtitle labels before stripping the label preceding EP.
 * @param text - Release post after collection and program title processing
 * @returns Post retaining the series and episode number
 */
export function normalizeSubtitledRelease(text: string) {
  if (!text.includes('(')) {
    return text
  }

  return text
    .replace(RE_SUBTITLED_KOREAN_TITLE, '《$1》')
    .replace(RE_ENGLISH_SUBTITLE_LABEL, '')
}
