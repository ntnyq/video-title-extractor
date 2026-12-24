/**
 * Allow this multiple of the title length limit when scanning past seasons, credits and decorations.
 */
export const TITLE_SEARCH_LENGTH_MULTIPLIER = 2

/**
 * Text immediately following a title in a streaming announcement or synopsis.
 */
export const TITLE_BOUNDARY_PHRASES: readonly string[] = [
  ', streaming ',
  ' takes you inside ',
  ' takes us inside ',
]

/**
 * Program types that complete a platform’s “original” credit.
 */
export const ORIGINAL_PROGRAM_TYPES: readonly string[] = [
  'series',
  'production',
  'show',
]

/**
 * Credits and viewing instructions that mark the end of a title.
 */
export const PLAYBACK_BOUNDARY_PHRASES: readonly string[] = [
  '? ',
  ' brought to you by',
  ' and see how ',
  ' and find out ',
  ' and discover ',
  ' free worldwide',
  ' for free',
  ' with guest ',
  ' with special guest ',
  ' on youtube',
  ' on netflix',
  ' on crunchyroll',
  ' now:',
  ' now!',
  ' now on ',
]

/**
 * Future release statements that rule out an available episode.
 */
export const FUTURE_RELEASE_PHRASES: readonly string[] = [
  ' is coming ',
  ' will premiere ',
  ' will air ',
  ' will be released ',
]

/**
 * Introductions to a named series in search priority order.
 */
export const ANNOUNCED_TITLE_CUES: readonly string[] = [
  'check it out below. ',
  'watch it below. ',
  'announce that ',
  'reveal that ',
]

/**
 * Opening words of a series description before a title hashtag.
 */
export const TAGGED_SERIES_PREFIXES: readonly string[] = ['my ', 'our ', 'the ']

/**
 * Program labels immediately preceding the title hashtag.
 */
export const TAGGED_SERIES_LABELS: readonly string[] = [
  ' series',
  ' show',
  ' podcast',
]

/**
 * Punctuation separating a release statement from a synopsis.
 */
export const RELEASE_SENTENCE_ENDINGS: readonly string[] = ['!', '.']

/**
 * Phrases that follow a series name at the start of a synopsis.
 */
export const SYNOPSIS_PREDICATES: readonly string[] = [
  ' is set in ',
  ' follows ',
  ' moves deeper ',
  ' tells the story of ',
  ' centers on ',
]

/**
 * A labeled series may introduce its synopsis with a title and a spaced dash.
 */
export const SERIES_SYNOPSIS_BOUNDARIES: readonly string[] = [
  ...SYNOPSIS_PREDICATES,
  ' — ',
  ' – ',
]

/**
 * Playback commands immediately before an episode number.
 */
export const PLAYBACK_VERBS: readonly string[] = ['stream', 'watch']

/**
 * Availability notices before an episode number that introduce a playable title.
 */
export const AVAILABILITY_PHRASES: readonly string[] = [
  'available now',
  'out now',
  'now streaming',
]

/**
 * Short, lowercase descriptions of a creator’s series in place of a program name.
 */
export const RE_SERIES_DESCRIPTION = /^(?:our|my) (?:[a-z-]+ ){0,3}series$/u

/**
 * Preposition and optional punctuation left after stripping a guest account.
 */
export const RE_TRAILING_GUEST_CREDIT = / with[ !?.,]*$/iu

/**
 * Match an unquoted Latin title following an episode, including prices and trailing exclamations.
 */
export const RE_EPISODE_FIRST_TITLE =
  /^[0-9\p{Script=Latin}][\p{Script=Latin}\p{M}0-9 ,&’':$./-]*!*$/u

/**
 * Match a trailing creator description containing a series hashtag.
 */
export const RE_TAGGED_SERIES_CREDIT = /, (?:our|my) #[\p{L}\d_]+ [a-z -]+,$/iu
