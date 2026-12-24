/**
 * Validated numbers with missing fields left null.
 */
export interface EpisodeNumbers {
  /**
   * First episode, nullable for complete releases.
   */
  episode: number | null
  /**
   * Last episode in a consecutive range.
   */
  episodeEnd: number | null
  /**
   * Season number.
   */
  season: number | null
}

/**
 * Numbering shared by all candidates in a post.
 */
export interface EpisodeInfo {
  /**
   * Post without season numbers.
   */
  episodeText: string
  /**
   * First episode number and position.
   */
  episodeMarker: RegExpExecArray | null
  /**
   * Raw episode number with a unit or prefix.
   */
  explicitEpisode: string | undefined
  /**
   * Whether a short drama or comic drama tag is present.
   */
  hasDramaLabel: boolean
  /**
   * Episode match without a unit.
   */
  bareEpisodeMatch: RegExpExecArray | null
  /**
   * Whether a full-series marker is present.
   */
  hasCompleteMarker: boolean
  /**
   * Validated season and episode numbers.
   */
  episodeNumbers: EpisodeNumbers
}
