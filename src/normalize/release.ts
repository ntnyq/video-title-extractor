import { RE_BARE_EPISODE_RANGE } from '../constants/episode.ts'
import { RE_DRAMA_LABEL } from '../constants/post.ts'
import {
  RE_AI_DRAMA_TAG,
  RE_ATTACHED_EPISODE_NUMBER,
  RE_BONUS_SEASON,
  RE_COMMA_SEPARATED_NAME,
  RE_COMPLETE_RANGE_TITLE,
  RE_EMBEDDED_SEASON,
  RE_EXTENDED_RELEASE_NUMBER,
  RE_HD_COLLECTION_TITLE,
  RE_HD_DRAMA_TITLE,
  RE_REGIONAL_EDITION_NUMBER,
  RE_RELEASE_SEASON,
  RE_RELEASE_TITLE_MARK,
  RE_REPEATED_SEASON_RELEASE,
  RE_SEASON_HASHTAG,
  RE_SEPARATED_EPISODE_NUMBER,
  RE_TAGGED_COLLECTION_NUMBER,
  RE_TIMED_RELEASE_NUMBER,
  RE_TV_EDITION_NUMBER,
  RE_UNLABELED_RELEASE_NUMBER,
} from '../constants/release.ts'
import {
  RE_EMOJI_FRAMED_TITLE,
  RE_NAME_FIELD,
  RE_SERIES_HASHTAG_CANDIDATE,
  RE_SLASH_DELIMITED_TITLE,
} from '../constants/series.ts'

/**
 * Use a verbatim hashtag match followed by a standalone number to delimit the title.
 * @param text - Post without URLs
 * @returns Post with title marks or original text if unconfirmed
 */
function markTaggedSeries(text: string) {
  if (
    RE_RELEASE_TITLE_MARK.test(text)
    || !(RE_DRAMA_LABEL.test(text) || RE_AI_DRAMA_TAG.test(text))
  ) {
    return text
  }

  for (const match of text.matchAll(RE_SERIES_HASHTAG_CANDIDATE)) {
    const title = match[0].slice(1)
    const start = text.indexOf(title)

    if (start >= 0 && start < match.index && text[start - 1] !== '#') {
      const tail = text.slice(start + title.length)

      // For short numbers touching the title, exclude time, currency, and date units after the separator.
      const episodeMatch = RE_ATTACHED_EPISODE_NUMBER.exec(tail)

      if (episodeMatch) {
        return `${text.slice(0, start)}《${title}》第${episodeMatch[0]}集${tail.slice(episodeMatch[0].length)}`
      }

      if (RE_SEPARATED_EPISODE_NUMBER.test(tail)) {
        return `${text.slice(0, start)}《${title}》${tail}`
      }
    }
  }

  return text
}

/**
 * Merge matching season markers in text and hashtags while preserving conflicts.
 * @param text - Post with series marked
 * @returns Post with seasons outside title marks
 */
function normalizeSeason(text: string) {
  if (!text.includes('季')) {
    return text
  }

  // Exclude bonus earlier seasons only when the current season is explicit.
  const textWithoutBonusSeason = text.replace(RE_BONUS_SEASON, '$1 ')
  const textWithSeasonOutsideTitle = textWithoutBonusSeason.replace(
    RE_EMBEDDED_SEASON,
    '《$1》$2',
  )
  const season = RE_RELEASE_SEASON.exec(textWithSeasonOutsideTitle)

  if (season === null) {
    return textWithSeasonOutsideTitle
  }

  // Shared posts often repeat the numbered title at the start.
  return textWithSeasonOutsideTitle
    .replace(RE_REPEATED_SEASON_RELEASE, '《$1》$2第$3集')
    .replace(RE_SEASON_HASHTAG, (tag, offset: number) =>
      tag.endsWith(season[0]) && offset > season.index ? ' ' : tag,
    )
}

/**
 * Standardize unusual number positions in release posts.
 * @param text - Unicode-normalized post
 * @returns Text for title and episode parsing
 */
export function normalizeReleaseFormat(text: string) {
  let post = normalizeSeason(markTaggedSeries(text))

  if (post.includes('第')) {
    post = post.replace(RE_EMOJI_FRAMED_TITLE, '《$2》')
  }

  if (post.includes('都齐了')) {
    post = post.replace(RE_COMPLETE_RANGE_TITLE, '《$2》$1')
  }

  if (post.startsWith('#')) {
    post = post.replace(RE_SLASH_DELIMITED_TITLE, '《$1》')
  }

  if (!RE_DRAMA_LABEL.test(post)) {
    return post
  }

  // Require a release marker or text boundary after numbers to exclude durations, years, and resolutions.
  return post
    .replace(RE_TV_EDITION_NUMBER, '》第$1集')
    .replace(RE_REGIONAL_EDITION_NUMBER, '》第$1集')
    .replace(RE_TIMED_RELEASE_NUMBER, '》第$1集')
    .replace(RE_EXTENDED_RELEASE_NUMBER, '》第$1集')
    .replace(RE_UNLABELED_RELEASE_NUMBER, '$1第$2集')
}

/**
 * Complete only clearly delimited ranges immediately after titles, excluding dates and bonus episodes.
 *
 * @param body - Text with title placeholders
 * @returns Text with episode units
 */
export function normalizeEpisodeRange(body: string) {
  return body.replace(RE_BARE_EPISODE_RANGE, '◆第$1-$2集')
}

/**
 * Use standalone fields and release markers to delimit unquoted titles, preserving context for scoring.
 *
 * @param text - Post without accounts or URLs
 * @returns Confirmed titles enclosed in title marks
 */
export function markReleaseFields(text: string) {
  // Require a matching hashtag when cast and genre hashtags may follow a name field.
  const seriesName = RE_NAME_FIELD.exec(text)?.[1]

  if (
    seriesName !== undefined
    && text.split(/\s+/u).includes(`#${seriesName}`)
  ) {
    return text.replace(RE_NAME_FIELD, '《$1》')
  }

  // A tagged collection and a comma-separated title have distinct opening punctuation.
  let post = text.startsWith('#')
    ? text.replace(RE_TAGGED_COLLECTION_NUMBER, '《$1》第$2集')
    : text

  if (post.includes(',')) {
    // Keep commas in short titles before English episode numbers.
    post = post.replace(RE_COMMA_SEPARATED_NAME, '《$1》')
  }

  if (!post.includes('高清')) {
    return post
  }

  return (
    post
      // Exclude resolution and episode totals from complete-series download titles.
      .replace(RE_HD_DRAMA_TITLE, '《$1》全集')
      .replace(RE_HD_COLLECTION_TITLE, '《$1》全集')
  )
}
