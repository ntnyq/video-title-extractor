import type { EpisodeInfo, EpisodeNumbers } from './episode.ts'
import type { VideoTitleOptions } from './public.ts'

/**
 * Length limits shared by training and inference during candidate generation.
 */
export type CandidateOptions = Pick<
  VideoTitleOptions,
  'maxPostLength' | 'maxSeriesLength'
>

/**
 * Series title and its boundaries in the source text.
 */
export interface SeriesNameCandidate {
  /**
   * Series title without surrounding punctuation.
   */
  series: string
  /**
   * Text trimmed from the start of a plain title.
   */
  prefix: string
  /**
   * Whether an adjacent number or program supports the name.
   */
  isLinkedToEpisode: boolean
  /**
   * Whether a category prefix was removed.
   */
  isCategoryPrefixStripped: boolean
  /**
   * Whether the title uses book title marks.
   */
  usesBookTitleMarks: boolean
  /**
   * Opening punctuation or hashtag marker, empty for plain text.
   */
  opening: string
}

/**
 * Masked post and title associations.
 */
export interface ParsedPostHeading {
  /**
   * Post with each series title replaced by a placeholder.
   */
  body: string
  /**
   * Distinct delimited titles in source order.
   */
  titles: string[]
  /**
   * Detected episode subtitle.
   */
  subtitle: string | null
  /**
   * Title next to the number, null if only the work is clear among multiple titles, or undefined for fewer than two titles.
   */
  numberedTitle: string | null | undefined
}

/**
 * Series sources inferred from hashtags and broadcast details.
 */
export interface SeriesSources {
  /**
   * Last line before the episode number or final line if no number appears.
   */
  lineBeforeEpisode: string
  /**
   * Hashtag before the episode number.
   */
  seriesTag: string | undefined
  /**
   * Additional candidates from hashtags or broadcast details.
   */
  additionalSeries: string | undefined
  /**
   * Episode title for an additional series candidate.
   */
  subtitle: string | undefined
}

/**
 * Post details for candidate generation and structured features.
 */
export interface TitleContext {
  /**
   * Original text without links or accounts.
   */
  normalizedText: string
  /**
   * Episode title for a hashtag candidate.
   */
  tagEpisodeTitle: string | null
  /**
   * Sole valid numbering information in the post.
   */
  episodeInfo: EpisodeInfo
  /**
   * Titles pending validation and deduplication.
   */
  names: SeriesNameCandidate[]
  /**
   * Titles with punctuation preserved.
   */
  titles: string[]
  /**
   * Post after masking titles and cleaning schedules.
   */
  body: string
  /**
   * Hashtag before the episode number.
   */
  seriesTag: string | undefined
  /**
   * Part of an episode.
   */
  part: string | null
  /**
   * Episode title for a standard candidate.
   */
  episodeTitle: string | null
}

/**
 * Candidate and model inputs shared by training and inference.
 */
export interface TitleCandidate extends EpisodeNumbers {
  /**
   * Candidate series title.
   */
  series: string
  /**
   * Part of an episode.
   */
  part: string | null
  /**
   * Episode title for this candidate.
   */
  episodeTitle: string | null
  /**
   * Text for character features with the current series masked.
   */
  context: string
  /**
   * Structured features in model weight order.
   */
  features: number[]
}

/**
 * Context for generating candidates from episode positions and title sources.
 */
export interface SeriesOptions {
  /**
   * Hashtag supported by episode and season positions.
   */
  sources: SeriesSources
  /**
   * Episode match position and post text.
   */
  episodeInfo: EpisodeInfo
  /**
   * Maximum series title length for candidate generation.
   */
  maxSeriesLength: number
}
