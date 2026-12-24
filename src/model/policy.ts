import { MAX_SERIES_LENGTH } from '../constants/config.ts'
import { VIDEO_TITLE_FALLBACK_REASONS } from '../constants/fallback.ts'
import type {
  ModelVideoTitleResult,
  VideoTitleFallbackReason,
  VideoTitleOptions,
} from '../types/public.ts'

/**
 * Check only the top candidate to avoid inflating other probabilities through renormalization.
 * @param result - Result that passed scoring checks
 * @param options - Title and episode restrictions and custom conditions
 * @returns First fallback reason or undefined on success
 */
export function findRejectionReason(
  result: ModelVideoTitleResult,
  options: VideoTitleOptions,
): VideoTitleFallbackReason | undefined {
  return (
    findSeriesRejection(result, options)
    ?? findEpisodeRejection(result, options)
    ?? findRangeRejection(result, options)
    ?? (options.accept?.(result) === false
      ? VIDEO_TITLE_FALLBACK_REASONS.rejected
      : undefined)
  )
}

/**
 * Check title length and list restrictions.
 * @param result - Top candidate
 * @param options - Acceptance criteria for this call
 * @returns First unmet condition or undefined on success
 */
function findSeriesRejection(
  result: ModelVideoTitleResult,
  options: VideoTitleOptions,
): VideoTitleFallbackReason | undefined {
  const { series } = result

  if (series.length < (options.minSeriesLength ?? 0)) {
    return VIDEO_TITLE_FALLBACK_REASONS.seriesTooShort
  }

  if (series.length > (options.maxSeriesLength ?? MAX_SERIES_LENGTH)) {
    return VIDEO_TITLE_FALLBACK_REASONS.seriesTooLong
  }

  if (options.excludeSeries?.includes(series) === true) {
    return VIDEO_TITLE_FALLBACK_REASONS.seriesExcluded
  }

  if (options.includeSeries && !options.includeSeries.includes(series)) {
    return VIDEO_TITLE_FALLBACK_REASONS.seriesNotIncluded
  }

  return undefined
}

/**
 * Check seasons, episodes, ranges, and parts.
 * @param result - Top candidate
 * @param options - Acceptance criteria for this call
 * @returns First unmet condition or undefined on success
 */
function findEpisodeRejection(
  result: ModelVideoTitleResult,
  options: VideoTitleOptions,
): VideoTitleFallbackReason | undefined {
  const { season, episode, episodeEnd, part } = result

  if (options.requireEpisode === true && episode === null) {
    return VIDEO_TITLE_FALLBACK_REASONS.missingEpisode
  }

  if (options.requireSeason === true && season === null) {
    return VIDEO_TITLE_FALLBACK_REASONS.missingSeason
  }

  if (options.allowEpisodeRange === false && episodeEnd !== null) {
    return VIDEO_TITLE_FALLBACK_REASONS.episodeRange
  }

  if (options.allowPart === false && part !== null) {
    return VIDEO_TITLE_FALLBACK_REASONS.part
  }

  return undefined
}

/**
 * Check bounds for the first and last episodes.
 * @param result - Top candidate
 * @param options - Acceptance criteria for this call
 * @returns First unmet condition or undefined on success
 */
function findRangeRejection(
  result: ModelVideoTitleResult,
  options: VideoTitleOptions,
): VideoTitleFallbackReason | undefined {
  const { episode, episodeEnd } = result

  if (
    episode !== null
    && ((options.minEpisode !== undefined && episode < options.minEpisode)
      || (options.maxEpisode !== undefined
        && (episodeEnd ?? episode) > options.maxEpisode))
  ) {
    return VIDEO_TITLE_FALLBACK_REASONS.episodeOutOfBounds
  }

  return undefined
}
