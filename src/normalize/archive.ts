import {
  RE_ARCHIVE_COLLECTION_HINT,
  RE_ARCHIVE_ICON_HINT,
  RE_ARCHIVE_EPISODE_HINT,
  RE_ARCHIVE_TITLE_HINT,
  RE_COMPLETE_EPISODE_COUNT,
  RE_COMPLETE_SEASON_HEADING,
  RE_COMPLETE_SEASON_LABEL,
  RE_EMOJI_SEPARATED_TITLE,
  RE_HASHED_EPISODE_NUMBER,
  RE_INTRODUCED_SERIES,
  RE_JOINED_BILINGUAL_TITLE,
  RE_KATAKANA_ANIME_TITLE,
  RE_PIPE_FINALE_HEADING,
  RE_QUOTED_ARCHIVE_EPISODE,
  RE_QUOTED_RECAP_HEADING,
  RE_REPEATED_ARCHIVE_TITLE,
  RE_ROMAN_EPISODE_HEADING,
  RE_SENTENCE_EPISODE_TITLE,
  RE_TAGGED_AI_EPISODE,
  RE_TAGGED_MAIN_EPISODE,
  RE_THAI_EPISODE_FRACTION,
  RE_THAI_SEASON_HEADING,
  RE_THAI_SEASON_TAG,
  RE_TRANSLATED_ARCHIVE_TITLE,
  RE_WATCH_ON_X,
} from '../constants/archive.ts'
import {
  RE_COMPLETE_ARCHIVE_RANGE,
  RE_REPEATED_ARCHIVE_RANGE,
  RE_REPEATED_RANGE_HASHTAG,
} from '../constants/collection.ts'
import { ROMAN_EPISODE_NUMERALS } from '../constants/episode.ts'
import { RE_CORNER_QUOTE } from '../constants/series.ts'

/**
 * Standardize complete-series notices and title and episode positions in serial posts.
 * @param text - Post with full-width characters normalized
 * @returns Post for number conflict checks by the shared parser
 */
export function normalizeArchivePost(text: string) {
  if (text.includes('〖完') && RE_COMPLETE_SEASON_LABEL.test(text)) {
    return text.replace(RE_COMPLETE_SEASON_HEADING, '《$1》第$2季全集')
  }

  if (text.includes('集')) {
    return RE_ARCHIVE_COLLECTION_HINT.test(text)
      ? normalizeArchiveCollection(text)
      : text
  }

  if (text.includes('話') || text.includes('本編第')) {
    return normalizeAnimeHeading(text)
  }

  if (
    !RE_ARCHIVE_TITLE_HINT.test(text)
    || !RE_ARCHIVE_EPISODE_HINT.test(text)
  ) {
    return text
  }

  return normalizeNumberedHeading(text)
}

/**
 * Collections may repeat a range in the title, plot, and hashtags.
 * @param text - Post with Chinese episode numbers
 * @returns Post with matching range endpoints merged
 */
function normalizeArchiveCollection(text: string) {
  let post = text

  if (post.includes('〖') && post.includes('#')) {
    // Use the Chinese hashtag to confirm the second bilingual title and keep both numbers for conflict checks.
    post = post.replace(RE_TRANSLATED_ARCHIVE_TITLE, '《$2》$1')
  }

  post = post.replace(RE_JOINED_BILINGUAL_TITLE, '《$2》')

  if (post.includes('集全集')) {
    post = post.replace(RE_COMPLETE_EPISODE_COUNT, '$1全集')
  }

  if (post.includes('有全集')) {
    post = post.replace(RE_REPEATED_ARCHIVE_TITLE, '《$1》第$2-$3集全集')
  }

  if (post.includes('从第')) {
    // Treat the number before `一次看完` as a total only when both endpoints are confirmed.
    post = post
      .replace(RE_COMPLETE_ARCHIVE_RANGE, '$1第1-$2集一次看完')
      .replace(RE_REPEATED_ARCHIVE_RANGE, '$1')
  }

  return post.includes('#第')
    ? post.replace(RE_REPEATED_RANGE_HASHTAG, '$1')
    : post
}

/**
 * Extract numbers before foreign titles and retain other episode references.
 * @param text - Post containing EP or Episode
 * @returns Post with standardized season and episode numbers
 */
function normalizeNumberedHeading(text: string) {
  const numbered = text
    // Require a series hashtag for single-letter codes to avoid matching product models.
    .replace(RE_TAGGED_AI_EPISODE, '《$1》EP$2')

  // Only sentence-final titles can introduce this form of episode announcement.
  const marked = numbered.includes('. Episode ')
    ? numbered.replace(RE_SENTENCE_EPISODE_TITLE, ' 《$1》EP$2')
    : numbered

  let post = marked.replace(RE_WATCH_ON_X, 'Watch 《$1》 on X')

  if (post.includes(' of ')) {
    post = post.replace(RE_INTRODUCED_SERIES, '《$2》EP$1 ')
  }

  if (post.includes('Episode #')) {
    post = post.replace(RE_HASHED_EPISODE_NUMBER, 'EP$1')
  }

  if (post.startsWith('Episode ')) {
    post = post.replace(RE_PIPE_FINALE_HEADING, '《$2》EP$1 ')
  }

  if (post.includes(':')) {
    post = post.replace(
      RE_ROMAN_EPISODE_HEADING,
      (_, title: string, ordinal: string) =>
        `《${title}》EP${ROMAN_EPISODE_NUMERALS.indexOf(ordinal) + 1}:`,
    )
  }

  if (post.includes('SS')) {
    post = post
      .replace(RE_THAI_SEASON_HEADING, '《$1》S$2E$3')
      .replace(RE_THAI_SEASON_TAG, '《$4》S$1E$2 $3')
  }

  return post.startsWith('(EP')
    ? post.replace(
        RE_THAI_EPISODE_FRACTION,
        (match, current: string, total: string, title: string) =>
          Number(current) <= Number(total)
            ? `《${title}》EP${current} `
            : match,
      )
    : post
}

/**
 * Separate Japanese series titles, episode titles, and quotes in recaps.
 * @param text - Post with Japanese episode numbers or a full-episode section
 * @returns Post retaining the series title and independent episode numbers
 */
function normalizeAnimeHeading(text: string) {
  let heading = text

  if (heading.startsWith('#')) {
    heading = heading.replace(RE_TAGGED_MAIN_EPISODE, '《$1》第$2集《$3》')
  }

  if (heading.includes('アニメ第')) {
    heading = heading.replace(RE_KATAKANA_ANIME_TITLE, '『$1』')
  }

  if (heading.includes('話』')) {
    heading = heading.replace(RE_QUOTED_ARCHIVE_EPISODE, '『$1』第$2話')
  }

  const post =
    heading.includes('話「') && RE_ARCHIVE_ICON_HINT.test(heading)
      ? heading.replace(RE_EMOJI_SEPARATED_TITLE, ' 『$1』')
      : heading

  // Exclude recap character names from title ranking and keep other episodes for conflict checks.
  if (RE_QUOTED_RECAP_HEADING.test(post)) {
    return post.replace(RE_CORNER_QUOTE, (quote, index: number) =>
      index === 0 ? quote : ' ',
    )
  }

  return post
}
