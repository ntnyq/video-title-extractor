import { MAX_POST_LENGTH, MAX_SERIES_LENGTH } from '../constants/config.ts'
import {
  RE_COMPLETION_NOTICE,
  RE_FULL_VIDEO_LINK,
  RE_HTTP_LINK,
  RE_KOREAN_REVIEW_LINK,
  RE_RELEASE_HINT,
  RE_TAGGED_SHORT_DRAMA,
  RE_TITLE_DISCUSSION,
} from '../constants/context.ts'
import { RE_COMPLETE_SERIES } from '../constants/episode.ts'
import {
  RE_DRAMA_LABEL,
  RE_DRAMA_PUBLISHER_TAG,
  RE_HASHTAG_TOKEN,
} from '../constants/post.ts'
import { normalizePostText } from '../normalize/post.ts'
import { normalizeSchedule } from '../normalize/schedule.ts'
import type { CandidateOptions, TitleContext } from '../types/candidate.ts'
import { cleanPostText, isExcludedVideo } from '../utils/text.ts'
import { normalizeCurrentBroadcast, resolveSeriesSources } from './broadcast.ts'
import { extractEpisodeDetails, findEpisodeInfo } from './episode.ts'
import { parsePostHeading } from './heading.ts'
import { selectStreamingSeason } from './roles.ts'
import { collectSeriesNames } from './series.ts'

/**
 * Parse episode numbers, parts, and title sources once per post.
 * @param postText - Original release post
 * @param options - Post and candidate length limits
 * @returns Shared context or undefined for missing or conflicting episode numbers
 */
export function parseTitleContext(
  postText: string,
  options: CandidateOptions = {},
): TitleContext | undefined {
  const {
    maxPostLength = MAX_POST_LENGTH,
    maxSeriesLength = MAX_SERIES_LENGTH,
  } = options

  if (postText.length > maxPostLength) {
    return undefined
  }

  const normalizedText = cleanPostText(postText)
  const head = findEligibleHeading(normalizedText, postText)

  if (!head) {
    return undefined
  }

  const { titles, subtitle } = head
  const { body, isCompleteSeason } = selectStreamingSeason(
    normalizeCurrentBroadcast(
      normalizeSchedule(normalizePostText(head.body)),
      titles,
    ),
  )
  // Finale reactions need both a resource link and a series tag to qualify as releases.
  const episodeInfo = findEpisodeInfo(
    body,
    isCompleteSeason || hasCompleteRelease(body, postText),
  )

  if (!episodeInfo) {
    return undefined
  }

  const { episodeText, episodeMarker } = episodeInfo
  const sources = resolveSeriesSources(head, episodeInfo)
  const names = collectSeriesNames(head, {
    sources,
    episodeInfo,
    maxSeriesLength,
  })

  const { part, episodeTitle } = extractEpisodeDetails(
    episodeText,
    episodeMarker,
  )

  return {
    normalizedText,
    tagEpisodeTitle: sources.subtitle ?? episodeTitle,
    episodeInfo,
    names,
    titles,
    body,
    seriesTag: sources.seriesTag,
    part,
    episodeTitle: subtitle ?? episodeTitle,
  }
}

/**
 * Check for explicit availability of the complete series.
 * @param body - Post with titles masked
 * @param postText - Original post with links
 * @returns Whether the title alone can be used without an episode number
 */
function hasCompleteRelease(body: string, postText: string) {
  return (
    RE_COMPLETE_SERIES.test(body)
    // Require a link adjacent to `全片` to exclude ordinary plot references.
    || (RE_DRAMA_LABEL.test(body) && RE_FULL_VIDEO_LINK.test(postText))
    || (postText.trimStart().startsWith('《') && isTaggedSynopsis(body))
    // Standalone short dramas may provide only a title and category tag.
    || RE_TAGGED_SHORT_DRAMA.test(body)
    || (RE_COMPLETION_NOTICE.test(body)
      && RE_DRAMA_LABEL.test(body)
      && RE_HTTP_LINK.test(postText))
  )
}

/**
 * Mask titles before excluding other video categories and comments citing external episodes.
 * @param normalizedText - Post stripped of links and mentions
 * @param postText - Original post retaining full-video links
 * @returns Title details for further parsing or undefined if excluded
 */
function findEligibleHeading(normalizedText: string, postText: string) {
  // A full-video marker inside a removed URL can still qualify the original post.
  if (
    !RE_RELEASE_HINT.test(normalizedText)
    && !RE_FULL_VIDEO_LINK.test(postText)
  ) {
    return undefined
  }

  const head = parsePostHeading(normalizedText)

  return head && !isExcludedBody(head.body) ? head : undefined
}

/**
 * Check exclusions only after masking titles that may contain category keywords.
 * @param body - Heading with series titles masked
 * @returns Whether the post describes an excluded video or a Korean review
 */
export function isExcludedBody(body: string) {
  return (
    isExcludedVideo(body)
    || (body.includes('출처') && RE_KOREAN_REVIEW_LINK.test(body))
  )
}

/**
 * Recognize a single unnumbered work promoted under two drama formats by the same publisher.
 * @param body - Post with the leading title masked and links removed
 * @returns Whether the synopsis and publisher tags support a standalone release
 */
function isTaggedSynopsis(body: string) {
  const tagStart = body.indexOf('#')

  if (tagStart < 0 || !body.startsWith('◆') || body.includes('◆', 1)) {
    return false
  }

  // Recommendation tags are common on releases. Check only the prose for review or request language.
  const prose = body.slice(1, tagStart)

  if (!/[。!?]/u.test(prose) || RE_TITLE_DISCUSSION.test(prose)) {
    return false
  }

  const tags = new Set(body.match(RE_HASHTAG_TOKEN))

  for (const tag of tags) {
    const publisher = RE_DRAMA_PUBLISHER_TAG.exec(tag)?.[1]

    if (publisher !== undefined && tags.has(`${publisher}漫剧`)) {
      return true
    }
  }

  return false
}
