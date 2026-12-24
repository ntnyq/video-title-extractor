import { LONG_SERIES_LENGTH_THRESHOLD } from '../constants/config.ts'
import {
  EPISODE_ASSESSMENT_PHRASES,
  PLOT_REVIEW_PREFIXES,
  REACTION_VIDEO_PHRASES,
  REVIEW_CONTEXT_WORD_LIMIT,
  REVIEW_SUBJECT_SUFFIXES,
  RE_AUDIENCE_COMMENT,
  RE_COMMENT_IN_SERIES_NAME,
  RE_DISCUSSION_CONTEXT,
  RE_DISCUSSION_GROUP_LABEL,
  RE_EPISODE_RELEASE,
  RE_NUMBERED_WATCH_PROMPT,
  RE_OTHER_VIDEO_CATEGORY,
  RE_PLOT_PLAYBACK_PROMPT,
  RE_STORY_PLAN,
  RE_TITLE_OR_UPDATE_REQUEST,
  RE_UPDATE_PROGRESS,
} from '../constants/context.ts'
import { RE_FIRST_EPISODE, RE_SEASON } from '../constants/episode.ts'
import { RE_DRAMA_LABEL } from '../constants/post.ts'

/**
 * Distinguish plot references to courses and plans from tutorial labels.
 * @param body - Post with the current title masked
 * @returns Category evidence retaining separate tutorial and teaching terms
 */
function categoryContext(body: string) {
  const plan = RE_STORY_PLAN.exec(body)

  if ((!plan && !body.includes('课程')) || !RE_DRAMA_LABEL.test(body)) {
    return body
  }

  // Leave standalone guides and unrelated mentions of 攻略 available to the category check.
  const context =
    plan && RE_FIRST_EPISODE.test(body.slice(0, plan.index))
      ? body.replace(RE_STORY_PLAN, '计划')
      : body
  const course = context.indexOf('课程')

  if (course < 0) {
    return context
  }

  const watch = context.search(RE_NUMBERED_WATCH_PROMPT)

  return watch > course && RE_PLOT_PLAYBACK_PROMPT.test(context.slice(watch))
    ? context.replace('课程', ' ')
    : context
}

/**
 * Scan a title-masked body once for negative release indicators.
 * @param body - Post after removing the current series hashtag when present
 * @param lower - Lowercase copy of that same body
 * @returns Indicators independent of title length and punctuation
 */
export function getNegativeSignals(body: string, lower = body.toLowerCase()) {
  // Distinguish community prompts in release posts from standalone discussions.
  const hasDiscussion = body.includes('讨论')
  const withoutGroupLinks = hasDiscussion
    ? body.replaceAll(RE_DISCUSSION_GROUP_LABEL, '')
    : body
  const context =
    hasDiscussion && RE_EPISODE_RELEASE.test(body)
      ? withoutGroupLinks.replaceAll(RE_DISCUSSION_CONTEXT, '')
      : withoutGroupLinks

  return {
    other: Number(
      RE_OTHER_VIDEO_CATEGORY.test(categoryContext(body))
        || isReactionVideo(lower),
    ),
    comment: Number(
      RE_AUDIENCE_COMMENT.test(context)
        || isPlotReview(context === body ? lower : context.toLowerCase()),
    ),
    progress: Number(RE_UPDATE_PROGRESS.test(body)),
    request: Number(RE_TITLE_OR_UPDATE_REQUEST.test(body)),
  }
}

/**
 * Flag candidates from other video genres, audience comments, or promotions.
 *
 * @param signals - Indicators for the body without the current series hashtag
 * @param series - Extracted series title
 * @param isPlainName - Whether paired punctuation is absent
 * @param isNumberedTag - Whether a standalone number follows the series hashtag
 * @returns Negative features for release intent
 */
export function extractNegativeFeatures(
  signals: ReturnType<typeof getNegativeSignals>,
  series: string,
  isPlainName: boolean,
  isNumberedTag: boolean,
) {
  return [
    signals.other,
    // A numbered title tag can contain words also used in audience comments.
    Number(
      isPlainName && !isNumberedTag && RE_COMMENT_IN_SERIES_NAME.test(series),
    ),
    signals.comment,
    Number(isPlainName && series.length > LONG_SERIES_LENGTH_THRESHOLD),
    signals.progress,
    signals.request,
  ]
}

/**
 * Identify reaction videos by their subject or genre label, preserving requests for viewer reactions.
 * @param lower - Lowercase post with bracketed titles masked
 * @returns Whether the announced video discusses another episode
 */
function isReactionVideo(lower: string) {
  if (!lower.includes('react')) {
    return false
  }

  // Episode-first normalization may insert a masked title between “reaction to” and the number.
  const subject = lower.replaceAll('◆ ', '')

  return REACTION_VIDEO_PHRASES.some(label => subject.includes(label))
}

/**
 * Check viewing reactions and plot evaluations on either side of the episode number.
 * @param lower - Lowercase post with delimited names masked
 * @returns Whether the writer evaluates the episode rather than announcing it
 */
function isPlotReview(lower: string) {
  if (
    lower.includes('rewatching episode ')
    || lower.includes('rewatching ep ')
  ) {
    return true
  }

  if (!lower.includes('ep')) {
    return false
  }

  const episode = RE_FIRST_EPISODE.exec(lower)

  if (episode) {
    const before = lower.slice(0, episode.index).trimEnd()
    const after = lower.slice(episode.index + episode[0].length).trimStart()

    // Anchor commentary to the number so later viewer prompts remain independent.
    if (
      PLOT_REVIEW_PREFIXES.some(cue => after.startsWith(cue))
      || hasReviewSubject(before)
      || (after.startsWith('has ')
        && after
          .split(' ', REVIEW_CONTEXT_WORD_LIMIT)
          .some(word => word.startsWith('divided')))
    ) {
      return true
    }
  }

  const at = lower.indexOf(' in episode ')

  if (at < 0) {
    return false
  }

  return EPISODE_ASSESSMENT_PHRASES.some(
    phrase => lower.lastIndexOf(phrase, at) >= 0,
  )
}

/**
 * Check for a review of a scene or a personal assessment immediately before the number.
 * @param before - Lowercase text preceding the first episode marker
 * @returns Whether the episode is the subject of commentary
 */
function hasReviewSubject(before: string) {
  // Season labels are normalized before scoring and may end with a comma.
  const subject = before.replace(RE_SEASON, '').trimEnd()
  const prefix = subject.endsWith(',')
    ? subject.slice(0, -1).trimEnd()
    : subject

  const padded = ` ${prefix}`

  return REVIEW_SUBJECT_SUFFIXES.some(cue => padded.endsWith(cue))
}
