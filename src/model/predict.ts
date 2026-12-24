import {
  MAX_POST_LENGTH,
  MAX_SERIES_LENGTH,
  MIN_CONFIDENCE,
} from '../constants/config.ts'
import { VIDEO_TITLE_FALLBACK_REASONS } from '../constants/fallback.ts'
import { extractTitleCandidates } from '../extract/candidates.ts'
import { extractNgrams } from '../features/ngrams.ts'
import type { TitleCandidate } from '../types/candidate.ts'
import type {
  ModelWeights,
  PredictOptions,
  ScoreGapOptions,
} from '../types/model.ts'
import type {
  FallbackVideoTitleResult,
  ModelVideoTitleResult,
  VideoTitleFallbackReason,
  VideoTitleInput,
  VideoTitleOptions,
  VideoTitleResult,
} from '../types/public.ts'
import { findRejectionReason } from './policy.ts'
import { computeCandidateProbabilities } from './probability.ts'

/**
 * Run the same inference logic with supplied parameters for offline model comparisons.
 * @param input - Post associated with the video
 * @param config - Model weights and optional criteria, defaulting to the built-in policy during evaluation
 * @returns Accepted result or first fallback reason
 */
export function predict(
  input: VideoTitleInput,
  config: PredictOptions,
): VideoTitleResult {
  const prepared = prepareInput(input, config.options)

  return typeof prepared === 'string' ? predictText(prepared, config) : prepared
}

/**
 * Both entry points share media checks and preprocessing. Early fallback skips language detection.
 * @param input - Original post
 * @param options - Extraction policy
 * @returns Preprocessed text or fallback result
 */
export function prepareInput(
  input: VideoTitleInput,
  options: VideoTitleOptions = {},
) {
  const mediaError = validateMediaCount(input.mediaCount, options)

  if (mediaError) {
    return mediaError
  }

  const text = options.preprocess ? options.preprocess(input.text) : input.text
  const maxPostLength = options.maxPostLength ?? MAX_POST_LENGTH

  if (text.length > maxPostLength) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.postTooLong)
  }

  return text
}

/**
 * Extract and score candidates after basic validation.
 * @param text - Text after user preprocessing
 * @param config - Weights and policy for this input
 * @returns Accepted result or fallback reason
 */
export function predictText(text: string, config: PredictOptions) {
  const { options = {} } = config
  const maxPostLength = options.maxPostLength ?? MAX_POST_LENGTH

  // Keep original candidates for scoring under stricter limits. Expand generation only for looser limits.
  const candidates = extractTitleCandidates(text, {
    maxPostLength,
    maxSeriesLength: Math.max(
      MAX_SERIES_LENGTH,
      options.maxSeriesLength ?? MAX_SERIES_LENGTH,
    ),
  })

  if (!candidates.length) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.noCandidate)
  }

  return selectBestCandidate(candidates, config)
}

/**
 * Compute the linear score from structured and character features in model order.
 * @param candidate - Series candidate to score
 * @param weights - Coefficients for both feature groups
 * @param runs - Character features shared within the current post
 * @returns Score before normalization
 */
function computeCandidateScore(
  candidate: TitleCandidate,
  weights: ModelWeights,
  runs?: Map<string, string[]>,
) {
  let score = candidate.features.reduce(
    (sum, feature, index) => sum + feature * (weights.structured[index] ?? 0),
    0,
  )

  for (const gram of extractNgrams(
    candidate.context,
    weights.gramLengths,
    runs,
  )) {
    score += weights.grams[gram] ?? 0
  }

  return score
}

/**
 * Score all candidates together, then check the top score, margin, and acceptance criteria.
 * @param candidates - All valid candidates for this post
 * @param config - Model coefficients and criteria for this call
 * @returns Top candidate or first fallback reason
 */
export function selectBestCandidate(
  candidates: TitleCandidate[],
  config: PredictOptions,
): VideoTitleResult {
  const { weights, options = {} } = config
  const { minConfidence = MIN_CONFIDENCE } = options
  // Title masking changes run boundaries. Share exact runs only within this post and model.
  const runs = candidates.length > 1 ? new Map<string, string[]>() : undefined
  const scores = candidates.map(candidate =>
    computeCandidateScore(candidate, weights, runs),
  )
  const probabilities = computeCandidateProbabilities(scores)
  const confidence = Math.max(0, ...probabilities)
  const index = probabilities.indexOf(confidence)
  const bestCandidate = candidates[index]

  // Candidates must beat the zero fallback score even at lower thresholds.
  if (
    !bestCandidate
    || (scores[index] ?? 0) <= 0
    || confidence < minConfidence
  ) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.lowConfidence, confidence)
  }

  if (
    hasAmbiguousScores(probabilities, {
      index,
      minGap: options.minConfidenceGap,
    })
  ) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.ambiguous, confidence)
  }

  const { series, season, episode, episodeEnd, part, episodeTitle } =
    bestCandidate

  const result: ModelVideoTitleResult = {
    category: 'drama',
    fallback: false,
    title: series,
    series,
    season,
    episode,
    episodeEnd,
    part,
    episodeTitle,
    confidence,
    method: 'model',
  }
  const reason = findRejectionReason(result, options)

  return reason ? fallback(reason, confidence) : result
}

/**
 * Keep the top score and clear series details.
 * @param reason - First unmet condition
 * @param confidence - Highest candidate probability or zero without candidates
 * @returns Fallback preserving existing enumerable fields and JSON output
 */
function fallback(
  reason: VideoTitleFallbackReason,
  confidence = 0,
): FallbackVideoTitleResult {
  const result: FallbackVideoTitleResult = {
    category: 'unknown',
    fallback: true,
    title: null,
    series: null,
    episode: null,
    episodeEnd: null,
    season: null,
    part: null,
    episodeTitle: null,
    confidence,
    method: 'fallback',
    reason,
  }

  return Object.defineProperty(result, 'reason', { enumerable: false })
}

/**
 * Check media count before preprocessing, assuming one video when omitted.
 * @param mediaCount - Media count in the post
 * @param options - Whether multiple media items are allowed
 * @returns Fallback for an invalid count or undefined if extraction can proceed
 */
function validateMediaCount(
  mediaCount: number | undefined,
  options: VideoTitleOptions,
) {
  const count = mediaCount ?? 1

  if (!Number.isInteger(count) || count < 1) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.invalidMediaCount)
  }

  if (count > 1 && options.allowMultipleMedia !== true) {
    return fallback(VIDEO_TITLE_FALLBACK_REASONS.multipleMedia)
  }

  return undefined
}

/**
 * Compare the top two scores when multiple candidates exist.
 * @param probabilities - Probabilities in candidate order
 * @param options - Top candidate index and required margin
 * @returns True for a tie or insufficient margin
 */
function hasAmbiguousScores(probabilities: number[], options: ScoreGapOptions) {
  const { index, minGap = 0 } = options
  const confidence = probabilities[index]
  const runnerUp = Math.max(...probabilities.filter((_, i) => i !== index))

  return (
    confidence !== undefined
    && (runnerUp === confidence || confidence - runnerUp < minGap)
  )
}
