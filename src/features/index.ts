import type { SeriesNameCandidate, TitleContext } from '../types/candidate.ts'
import { extractBoundaryFeatures } from './boundary.ts'
import { extractNegativeFeatures, getNegativeSignals } from './negative.ts'
import { extractReleaseFeatures, getReleaseSignals } from './release.ts'
import { extractRoleFeatures } from './roles.ts'

/**
 * Indicators for a single parsed post. Negative features can depend on which hashtag is removed.
 */
interface FeatureSignals extends ReturnType<typeof getReleaseSignals> {
  /**
   * Computed only for candidates that leave the original masked body intact.
   */
  negative?: ReturnType<typeof getNegativeSignals>
}

/**
 * Assemble features by weight index. Retrain after changing the order.
 * @param post - Shared post analysis
 * @param name - Current title and boundaries
 * @param hasMatchingHashtag - Whether a multi-candidate post has a matching hashtag
 * @param shared - Per-post cache for candidates with the same masked body
 * @returns Features aligned with structured coefficients
 */
export function extractFeatures(
  post: TitleContext,
  name: SeriesNameCandidate,
  hasMatchingHashtag: boolean,
  shared?: FeatureSignals,
) {
  const { episodeInfo, names, titles, body, seriesTag } = post
  const { series } = name
  const hasBracketedTitles = titles.length > 0
  const signals: FeatureSignals =
    shared ?? getReleaseSignals(body, post.normalizedText)

  // A matching prefix inside a longer hashtag also changes the original replacement.
  const withoutTag = body.replace(`#${series}`, '')
  const negative =
    withoutTag === body
      ? (signals.negative ??= getNegativeSignals(body, signals.lower))
      : getNegativeSignals(withoutTag)

  return [
    1,
    Number(hasBracketedTitles),
    Number(Boolean(episodeInfo.explicitEpisode)),
    Number(episodeInfo.hasDramaLabel),
    Number(seriesTag !== undefined && !hasBracketedTitles),
    Number(episodeInfo.hasCompleteMarker),
    Number(Boolean(episodeInfo.bareEpisodeMatch)),
    ...extractNegativeFeatures(
      negative,
      series,
      !hasBracketedTitles,
      Boolean(episodeInfo.bareEpisodeMatch && seriesTag === series),
    ),
    ...extractBoundaryFeatures(name, titles, hasMatchingHashtag),
    ...extractReleaseFeatures(post, name, signals),
    ...extractRoleFeatures(name, titles, episodeInfo, names.length),
    // Actor comments and platform labels can both adjoin episode numbers. Score by content and source.
    Number(body.includes('出演') && body.includes('役')),
    Number(series.includes('配信中')),
    Number(titles.includes(`『#${series}』`)),
    Number(name.opening === '#' && body.trimEnd().endsWith(`#${series}`)),
  ]
}
