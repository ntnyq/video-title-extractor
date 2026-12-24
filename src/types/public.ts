import type { VIDEO_TITLE_FALLBACK_REASONS } from '../constants/fallback.ts'

/**
 * Post associated with a video.
 */
export interface VideoTitleInput {
  /**
   * Post body.
   */
  text: string
  /**
   * Video count. By default only single-video posts are processed.
   *
   * @default 1
   */
  mediaCount?: number
}

/**
 * Series details returned when the model accepts a candidate.
 */
export interface ModelVideoTitleResult {
  /**
   * Video category, always short drama.
   */
  category: 'drama'
  /**
   * The model selected a title without fallback.
   */
  fallback: false
  /**
   * The model selected the title.
   */
  method: 'model'
  /**
   * Model score at or above the acceptance threshold.
   */
  confidence: number
  /**
   * Video title, identical to series.
   */
  title: string
  /**
   * Series title extracted from the post.
   */
  series: string
  /**
   * Season number or null if unspecified.
   */
  season: number | null
  /**
   * Episode number or start of a range, or null if unspecified.
   */
  episode: number | null
  /**
   * Last episode in a range or null without a range.
   */
  episodeEnd: number | null
  /**
   * Opening, middle, or closing part marker or null if unspecified.
   */
  part: string | null
  /**
   * Episode title or null if unavailable.
   */
  episodeTitle: string | null
}

/**
 * Fallback result when no candidate is accepted.
 */
export interface FallbackVideoTitleResult {
  /**
   * First failed check. This non-enumerable property is omitted from serialization.
   */
  readonly reason: VideoTitleFallbackReason
  /**
   * Category is unknown when no short drama is identified.
   */
  category: 'unknown'
  /**
   * The caller should use its original naming strategy.
   */
  fallback: true
  /**
   * Fallback retains the candidate score.
   */
  method: 'fallback'
  /**
   * Rejected candidate score or 0 if no candidate was generated.
   */
  confidence: number
  /**
   * Video title, always null on fallback.
   */
  title: null
  /**
   * Series title, always null on fallback.
   */
  series: null
  /**
   * Season number, always null on fallback.
   */
  season: null
  /**
   * First episode, always null on fallback.
   */
  episode: null
  /**
   * Last episode, always null on fallback.
   */
  episodeEnd: null
  /**
   * Episode part, always null on fallback.
   */
  part: null
  /**
   * Episode title, always null on fallback.
   */
  episodeTitle: null
}

/**
 * The fallback field distinguishes accepted results from fallback results.
 */
export type VideoTitleResult = ModelVideoTitleResult | FallbackVideoTitleResult

/**
 * Fallback reason from input validation, model scoring, or acceptance criteria.
 */
export type VideoTitleFallbackReason =
  (typeof VIDEO_TITLE_FALLBACK_REASONS)[keyof typeof VIDEO_TITLE_FALLBACK_REASONS]

/**
 * Settings for one call or a reusable extractor.
 */
export interface VideoTitleOptions {
  /**
   * Minimum candidate probability for acceptance, from 0 to 1.
   *
   * @default 0.8
   */
  minConfidence?: number
  /**
   * Minimum probability gap between the top two candidates, from 0 to 1. Ignored for a single candidate.
   *
   * @default 0
   */
  minConfidenceGap?: number
  /**
   * Whether to allow posts with multiple videos.
   *
   * @default false
   */
  allowMultipleMedia?: boolean
  /**
   * Maximum post length in UTF-16 code units after preprocessing and before normalization.
   *
   * @default 30000
   */
  maxPostLength?: number
  /**
   * Minimum title length in UTF-16 code units. Omit to use built-in rules.
   */
  minSeriesLength?: number
  /**
   * Maximum series title length in UTF-16 code units.
   *
   * @default 60
   */
  maxSeriesLength?: number
  /**
   * Accept only exact title matches. Omit for unrestricted selection.
   */
  includeSeries?: readonly string[]
  /**
   * Exclude exact matches, taking precedence over includeSeries.
   *
   * @default [ ]
   */
  excludeSeries?: readonly string[]
  /**
   * Whether an episode number is required.
   *
   * @default false
   */
  requireEpisode?: boolean
  /**
   * Whether a season number is required.
   *
   * @default false
   */
  requireSeason?: boolean
  /**
   * Whether to allow episode ranges.
   *
   * @default true
   */
  allowEpisodeRange?: boolean
  /**
   * Whether to allow opening, middle, and closing parts.
   *
   * @default true
   */
  allowPart?: boolean
  /**
   * Inclusive lower bound for detected episodes, including the first episode.
   */
  minEpisode?: number
  /**
   * Inclusive upper bound for detected episodes, including the end of a range.
   */
  maxEpisode?: number
  /**
   * Process raw text synchronously before length checks and built-in normalization.
   */
  preprocess?: (text: string) => string
  /**
   * Check results synchronously after built-in validation. Return false to trigger fallback.
   */
  accept?: (result: Readonly<ModelVideoTitleResult>) => boolean
}
