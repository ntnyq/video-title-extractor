/**
 * Possible values of the extraction result’s reason field.
 */
export const VIDEO_TITLE_FALLBACK_REASONS = {
  /**
   * The post contains multiple videos while only one is allowed.
   */
  multipleMedia: 'multiple-media',
  /**
   * The video count must be a positive integer.
   */
  invalidMediaCount: 'invalid-media-count',
  /**
   * The post exceeds the length limit.
   */
  postTooLong: 'post-too-long',
  /**
   * No valid series title candidates were found.
   */
  noCandidate: 'no-candidate',
  /**
   * The top candidate falls below the confidence threshold or fails to beat fallback.
   */
  lowConfidence: 'low-confidence',
  /**
   * The top scores are tied or too close.
   */
  ambiguous: 'ambiguous',
  /**
   * The series title is too short.
   */
  seriesTooShort: 'series-too-short',
  /**
   * The series title is too long.
   */
  seriesTooLong: 'series-too-long',
  /**
   * The series title is missing from the allowlist.
   */
  seriesNotIncluded: 'series-not-included',
  /**
   * The series title is on the exclusion list.
   */
  seriesExcluded: 'series-excluded',
  /**
   * A required episode number is missing.
   */
  missingEpisode: 'missing-episode',
  /**
   * A required season number is missing.
   */
  missingSeason: 'missing-season',
  /**
   * Episode ranges are disabled.
   */
  episodeRange: 'episode-range',
  /**
   * The episode falls outside the configured range.
   */
  episodeOutOfBounds: 'episode-out-of-bounds',
  /**
   * Episode parts are disabled.
   */
  part: 'part',
  /**
   * The custom acceptance rule rejected the title.
   */
  rejected: 'rejected',
} as const
