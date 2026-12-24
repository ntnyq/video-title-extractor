/**
 * Shortest character feature in Unicode code points. Also the prefix length for the inference index.
 */
export const MIN_NGRAM_LENGTH = 2

/**
 * Longest character feature in code points during training. Inference uses the indexed maximum for each prefix.
 */
export const MAX_NGRAM_LENGTH = 4

/**
 * Deduplicate runs only above this count to avoid allocating a second set for short posts.
 */
export const SEGMENT_DEDUP_THRESHOLD = 16

/**
 * Maximum number of fields split from the episode suffix before empty fields are removed.
 */
export const EPISODE_WORD_SPLIT_LIMIT = 24

/**
 * Exclusive word index for the opening release clause, including any leading “of” in the count.
 */
export const RELEASE_CONTEXT_END = 6

/**
 * Number of words after the episode marker to check for ratings and sources.
 */
export const RATING_CONTEXT_WORD_LIMIT = 10

/**
 * Time words that indicate an upcoming episode.
 */
export const SCHEDULE_TIME_WORDS: ReadonlySet<string> = new Set([
  'tomorrow',
  'tonight',
  'soon',
])

/**
 * Release verbs that signal a schedule alongside “this” or “next”.
 */
export const ANNOUNCEMENT_VERBS: ReadonlySet<string> = new Set([
  'airs',
  'premieres',
  'releases',
  'drops',
  'arrives',
  'comes',
  'coming',
])

/**
 * Verbs that signal a future release immediately after “will”.
 */
export const FUTURE_RELEASE_VERBS: ReadonlySet<string> = new Set([
  'air',
  'stream',
  'premiere',
  'drop',
  'release',
  'be',
])

/**
 * Words that identify reviews or recaps after an episode number.
 */
export const REVIEW_WORDS: ReadonlySet<string> = new Set(['review', 'recap'])

/**
 * Rating terms and sources near an episode number.
 */
export const RATING_WORDS: ReadonlySet<string> = new Set([
  'rating',
  'ratings',
  'rated',
  'imdb',
])

/**
 * Opening phrases that signal commentary after an episode number.
 */
export const COMMENTARY_PREFIXES: readonly string[] = [
  'reaction',
  'discussion',
  'starts to',
  'starts like',
  'feels like',
  'plays like',
  'well done',
]

/**
 * Phrases indicating a delay or hiatus near the episode number.
 */
export const BROADCAST_DELAY_PHRASES: readonly string[] = [
  'no broadcast',
  'on hiatus',
  'postponed',
  'delayed',
]

/**
 * Labels at the start of a post that mark a review or reaction.
 */
export const COMMENTARY_LABELS: readonly string[] = [
  'review:',
  'recap:',
  'reaction:',
]

/**
 * Schedule notices before the first episode number.
 */
export const SCHEDULE_PHRASES: readonly string[] = [
  'release schedule',
  'broadcast schedule',
  'no broadcast',
  'on hiatus',
]

/**
 * Days and weekend references that follow “this” or “next” in a release schedule.
 */
export const SCHEDULE_DAY_WORDS: ReadonlySet<string> = new Set([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
  'weekend',
])

/**
 * Check for a possible English episode or season code before extracting word features.
 */
export const RE_ENGLISH_EPISODE_HINT = /ep|s\d/i

/**
 * Match runs of at least two Han or kana characters for character features.
 */
export const RE_CHARACTER_NGRAM_RUN =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]{2,}/gu
