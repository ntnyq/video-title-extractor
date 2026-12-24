import { RE_EPISODE } from '../constants/episode.ts'
import {
  PREVIEW_IMAGE_LABELS,
  PRE_REVIEW_RELEASE_PHRASES,
  RE_ADVANCE_NOTICE,
  RE_ARC_EPISODE,
  RE_CHINESE_EPISODE_RELEASE,
  RE_ENGLISH_EPISODE_RELEASE,
  RE_EPISODE_PREVIEW,
  RE_JAPANESE_EPISODE_RELEASE,
  RE_PRODUCTION_LOG,
  RE_QUOTED_JAPANESE_EPISODE,
  RE_RELATED_CONTENT,
  SCHEDULE_INTERRUPTION_TERMS,
} from '../constants/release.ts'
import { isRelease } from '../normalize/languages/en.ts'
import type { SeriesNameCandidate, TitleContext } from '../types/candidate.ts'

/**
 * Scan the same masked body once across competing names. Hashtag removal only affects negative features.
 * @param body - Post with bracketed titles masked
 * @param normalizedText - Post retaining the original titles
 * @returns Release signals independent of the candidate and its boundaries
 */
export function getReleaseSignals(body: string, normalizedText: string) {
  const lower = body.toLowerCase()
  const announcement = releaseClause(body, lower)

  return {
    lower,
    // Learn separate weights for previews, rehearsals, and advance notices with full episode numbers.
    advance: Number(isAdvanceNotice(lower) || RE_ADVANCE_NOTICE.test(body)),
    // Production logs and character reveals can mention the latest episode as context.
    related: Number(
      RE_PRODUCTION_LOG.test(body) || RE_RELATED_CONTENT.test(normalizedText),
    ),
    // Full episodes, next-day previews, and highlights may share numbers and full-series links.
    preview: Number(RE_EPISODE_PREVIEW.test(announcement)),
  }
}

/**
 * Distinguish releases, program labels, and episode subtitles while preserving legacy feature order.
 * @param post - Parsed body, original titles and normalized text
 * @param name - Current candidate
 * @param signals - Shared release indicators for this post
 * @returns Release context and candidate boundary features
 */
export function extractReleaseFeatures(
  post: TitleContext,
  name: SeriesNameCandidate,
  signals = getReleaseSignals(post.body, post.normalizedText),
) {
  const { body, normalizedText, titles } = post
  const quote = name.opening
  const usesCornerQuotes = quote === '『' || quote === '「'

  return [
    signals.advance,
    Number(RE_ARC_EPISODE.test(normalizedText)),
    Number(titles.length > 1 && usesCornerQuotes),
    Number(usesCornerQuotes && name.isLinkedToEpisode),
    Number(name.prefix.includes('=')),
    Number(name.series.includes('=')),
    signals.related,
    Number(titles.length === 1 && name.isLinkedToEpisode),
    Number(name.opening === '#'),
    Number(
      titles.length > 1
        && quote === '『'
        && body.indexOf('ドラマ◆') <= body.indexOf('◆')
        && !RE_QUOTED_JAPANESE_EPISODE.test(normalizedText),
    ),
    signals.preview,
    // Apply release evidence to the main title without also boosting Japanese episode subtitles.
    Number(hasReleaseAnnouncement(body, name, titles.length)),
  ]
}

/**
 * Check multilingual release statements against this candidate, excluding episode quotes.
 * @param body - Post with titles hidden
 * @param name - Current candidate and associated number
 * @param titleCount - Number of delimited titles
 * @returns Whether the release statement supports this candidate
 */
function hasReleaseAnnouncement(
  body: string,
  name: SeriesNameCandidate,
  titleCount: number,
) {
  return (
    ((titleCount === 1 || name.isLinkedToEpisode)
      && RE_CHINESE_EPISODE_RELEASE.test(body))
    || (titleCount === 0 && RE_ENGLISH_EPISODE_RELEASE.test(body))
    || ((titleCount === 1 || name.opening === '『')
      && RE_JAPANESE_EPISODE_RELEASE.test(body))
  )
}

/**
 * A released program may discuss another work’s trailer. Only inspect the preceding release statement.
 * @param body - Post with titles obscured
 * @param lower - Lowercase copy for matching English release cues
 * @returns Text for detecting previews and highlights
 */
function releaseClause(body: string, lower: string) {
  const review = lower.indexOf(' review ')

  if (review < 0) {
    return body
  }

  return PRE_REVIEW_RELEASE_PHRASES.some(label =>
    lower.slice(0, review).includes(label),
  )
    ? body.slice(0, review)
    : body
}

/**
 * Identify preview labels and premiere notices attached to the numbered episode before checking later sentences.
 * @param prefix - Lowercase heading before the episode
 * @param tail - Text immediately following the episode, if present
 * @returns Whether the number refers to a preview or future premiere
 */
function isUpcomingEpisode(prefix: string, tail: string | undefined) {
  if (tail === undefined) {
    return false
  }

  const heading = prefix.trim()

  return (
    tail.startsWith('will premiere ')
    || tail.startsWith('preview')
    || heading.startsWith('anime preview:')
    || heading.startsWith('[preview]')
    || heading === 'preview'
    || heading.endsWith(' preview')
  )
}

/**
 * Distinguish preview clips, stills and hiatus schedules from episode releases.
 * @param lower - Lowercase post after masking bracketed titles
 * @returns Whether the post announces a preview or a schedule interruption
 */
function isAdvanceNotice(lower: string) {
  // A preview after a complete release statement can refer to the next episode.
  if (lower.includes('preview') || lower.includes('will premiere ')) {
    const [episode] = lower.matchAll(RE_EPISODE)
    const tail =
      episode && lower.slice(episode.index + episode[0].length).trimStart()

    // A later availability statement may refer only to earlier episodes.
    if (isUpcomingEpisode(lower.slice(0, episode?.index), tail)) {
      return true
    }

    if (PREVIEW_IMAGE_LABELS.some(label => lower.includes(label))) {
      return tail === undefined || !isRelease(tail)
    }
  }

  return (
    lower.includes('schedule')
    && SCHEDULE_INTERRUPTION_TERMS.some(label => lower.includes(label))
  )
}
