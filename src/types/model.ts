import type { VideoTitleOptions } from './public.ts'

/**
 * Linear model parameters shared by training and inference.
 */
export interface ModelWeights {
  /**
   * Coefficients indexed by structured feature position.
   */
  structured: number[]
  /**
   * Coefficients keyed by character sequence. Unknown sequences have zero weight.
   */
  grams: Record<string, number>
  /**
   * Maximum length in code points by bigram prefix, omitted during training.
   */
  gramLengths?: ReadonlyMap<string, number>
}

/**
 * Model parameters and acceptance policy for inference.
 */
export interface PredictOptions {
  /**
   * Learned structured and character feature coefficients.
   */
  weights: ModelWeights
  /**
   * Uses the default extraction policy when omitted.
   */
  options?: VideoTitleOptions
}

/**
 * Settings for comparing candidate probabilities within a post.
 */
export interface ScoreGapOptions {
  /**
   * Index of the top candidate.
   */
  index: number
  /**
   * Minimum probability gap. Ties always trigger fallback.
   *
   * @default 0
   */
  minGap: number | undefined
}
