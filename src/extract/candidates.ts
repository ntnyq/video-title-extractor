import {
  RE_SHARE_ATTRIBUTION,
  RE_TAG_PREFIXED_DRAMA,
} from '../constants/chinese.ts'
import { RE_EP_PREFIX, RE_LEADING_EPISODE_COUNT } from '../constants/episode.ts'
import {
  RELEASE_NOTICE_PREFIXES,
  RE_RECAP_BEFORE_SAME_EPISODE,
} from '../constants/japanese.ts'
import { RE_HASHTAG_TOKEN } from '../constants/post.ts'
import { extractFeatures } from '../features/index.ts'
import { getReleaseSignals } from '../features/release.ts'
import type {
  CandidateOptions,
  SeriesNameCandidate,
  TitleCandidate,
  TitleContext,
} from '../types/candidate.ts'
import { parseTitleContext } from './context.ts'
import { isValidSeriesName } from './series.ts'

/**
 * Generate series candidates for both training and inference.
 * @param postText - Preprocessed post text
 * @param options - Post and candidate length limits
 * @returns Empty array on conflicts or missing position information
 */
export function extractTitleCandidates(
  postText: string,
  options: CandidateOptions = {},
): TitleCandidate[] {
  const post = parseTitleContext(postText, options)

  if (!post || post.names.length === 0) {
    return []
  }

  return buildCandidates(post, options)
}

/**
 * Limit character features to the shared release while keeping the full post for structured checks.
 * @param post - Parsed heading and original normalized text
 * @returns Text preceding any separate recap or reaction
 */
function characterContext({ normalizedText, episodeInfo }: TitleContext) {
  // A release announcement repeating the recap number takes precedence over the recap.
  const release = normalizedText.replace(RE_RECAP_BEFORE_SAME_EPISODE, '$1')

  const credit =
    episodeInfo.hasDramaLabel && RE_TAG_PREFIXED_DRAMA.test(release)
      ? release.search(RE_SHARE_ATTRIBUTION)
      : -1

  return credit < 0 ? release : release.slice(0, credit)
}

/**
 * Validate names in source order and keep the first valid occurrence per series.
 * @param post - Parsed titles and episode positions
 * @param options - Candidate length limits
 * @returns Model inputs with the current title masked
 */
export function buildCandidates(post: TitleContext, options: CandidateOptions) {
  const { normalizedText, episodeInfo, names } = post
  const context = characterContext(post)
  const candidates: TitleCandidate[] = []
  const seenSeries = names.length > 1 ? new Set<string>() : undefined
  const hashtags = collectCandidateHashtags(post)

  let signals: ReturnType<typeof getReleaseSignals> | undefined

  for (const name of names) {
    const { series } = name

    if (
      seenSeries?.has(series) === true
      || !isEligibleName(post, name, options)
    ) {
      continue
    }

    // Defer full-body scans until at least one title survives validation.
    signals ??= getReleaseSignals(post.body, normalizedText)
    seenSeries?.add(series)
    candidates.push({
      series,
      ...episodeInfo.episodeNumbers,
      part: post.part,
      episodeTitle:
        name.opening === '#' ? post.tagEpisodeTitle : post.episodeTitle,
      context: context.replaceAll(series, ' '),
      features: extractFeatures(
        post,
        name,
        hashtags?.has(`#${series}`) === true,
        signals,
      ),
    })
  }

  return candidates
}

/**
 * Only competing names use hashtag evidence in the boundary features.
 * @param post - Parsed post before filtering names
 * @returns Exact tags when more than one name is proposed
 */
export function collectCandidateHashtags(post: TitleContext) {
  return post.names.length > 1 && post.normalizedText.includes('#')
    ? new Set(post.normalizedText.match(RE_HASHTAG_TOKEN))
    : undefined
}

/**
 * Apply the position check only to posts containing delimited titles.
 * @param post - Parsed post with title placeholders
 * @param name - Proposed title
 * @param options - Candidate length limits
 * @returns Whether the name may be scored
 */
function isEligibleName(
  post: TitleContext,
  name: SeriesNameCandidate,
  options: CandidateOptions,
) {
  const { episodeText, episodeMarker } = post.episodeInfo

  return (
    isValidSeriesName(name.series, options)
    && !(
      post.titles.length > 0
      && episodeMarker
      && hasDetachedNumber(episodeText, episodeMarker, name)
    )
  )
}

/**
 * Check whether a preceding number belongs to the title after ruling out conflicting episodes.
 * @param text - Post with title placeholders intact
 * @param episodeMarker - First episode occurrence
 * @param name - Candidate title and source
 * @returns Whether the number lacks a clear link to the title
 */
function hasDetachedNumber(
  text: string,
  episodeMarker: RegExpExecArray,
  name: SeriesNameCandidate,
) {
  const { series, opening } = name
  const titleIndex = text.indexOf('◆')
  const episodeEndIndex = episodeMarker.index + episodeMarker[0].length

  if (
    opening === '#'
    || titleIndex <= episodeEndIndex
    || !text.slice(episodeEndIndex, titleIndex).trim()
  ) {
    return false
  }

  // A collection link or explicit free release notice may separate the number and title.
  const gap = text.slice(episodeEndIndex, titleIndex)

  if (
    (RE_EP_PREFIX.test(episodeMarker[0]) && gap.startsWith('全集'))
    || RELEASE_NOTICE_PREFIXES.some(label => gap.startsWith(label))
  ) {
    return false
  }

  const tag = `#${series}第`
  const index = text.indexOf(tag, titleIndex)

  return (
    index < 0 || !RE_LEADING_EPISODE_COUNT.test(text.slice(index + tag.length))
  )
}
