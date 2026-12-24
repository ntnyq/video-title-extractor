/**
 * Maximum title span in Unicode regexes that can match supplementary characters. Candidate lengths are checked separately in UTF-16 code units.
 */
export const MAX_TITLE_CODE_POINTS = 60

/**
 * Longer inputs may contain multiple posts. Measured in UTF-16 code units.
 */
export const MAX_POST_LENGTH = 30000

/**
 * Maximum candidate title length in UTF-16 code units.
 */
export const MAX_SERIES_LENGTH = 60

/**
 * Unquoted titles above this length activate the long-title feature.
 */
export const LONG_SERIES_LENGTH_THRESHOLD = 14

/**
 * Minimum confidence required to accept a model candidate.
 */
export const MIN_CONFIDENCE = 0.8

/**
 * Cap candidates scored per post to limit repeated character feature extraction on long lists.
 */
export const MAX_CANDIDATES = 8
