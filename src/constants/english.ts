/**
 * Minimum number of consecutive uppercase words in a trailing title.
 */
export const MIN_UPPERCASE_TITLE_WORDS = 2

/**
 * Minimum number of words before a trailing uppercase title to treat the prefix as a synopsis.
 */
export const MIN_TITLE_PREFIX_WORDS = 3

/**
 * Labels before a colon that introduce a title or release detail.
 */
export const RELEASE_FIELD_LABELS: ReadonlySet<string> = new Set([
  'new episode',
  'out now',
  'update',
  'title',
  'watch',
  'series',
  'anime',
])

/**
 * Lowercase abbreviations whose periods do not end a sentence.
 */
export const ABBREVIATIONS: ReadonlySet<string> = new Set([
  'dr',
  'mr',
  'mrs',
  'ms',
  'st',
  'prof',
  'vs',
])

/**
 * Punctuation that can end a sentence before an English title.
 */
export const SENTENCE_TERMINATORS: ReadonlySet<string> = new Set([
  '.',
  '!',
  '?',
])

/**
 * Words that introduce a playback instruction before “watch” or “stream”.
 */
export const PLAYBACK_CUE_WORDS: ReadonlySet<string> = new Set([
  'can',
  'finally',
  'now',
  'please',
  'go',
])

/**
 * Generic references to the creator’s series after a leading episode number.
 */
export const GENERIC_SERIES_NAMES: ReadonlySet<string> = new Set([
  'my new series',
  'my series',
  'our series',
  'our new series',
])

/**
 * Closing remarks and link prompts to exclude from announced titles.
 */
export const ANNOUNCEMENT_CLOSINGS: ReadonlySet<string> = new Set([
  'thank you',
  'enjoy',
  'thanks for watching',
  'link in bio',
])

/**
 * Case-sensitive sentence subjects that introduce a synopsis without naming the series.
 */
export const GENERIC_SYNOPSIS_SUBJECTS: ReadonlySet<string> = new Set([
  'He',
  'She',
  'It',
  'This',
  'That',
  'The story',
  'The episode',
])

/**
 * Paired title delimiters shared by heading and playback-instruction parsing.
 */
export const TITLE_QUOTES = [
  ["'", "'"],
  ['‘', '’'],
  ['“', '”'],
  ['"', '"'],
] as const

/**
 * Invitations that introduce a returning series by name.
 */
export const RETURN_INVITATIONS: readonly string[] = [
  'time to go back to ',
  'welcome back to ',
  'return to ',
]

/**
 * Phrases that announce current availability at the start of a clause.
 */
export const RELEASE_PREDICATES: readonly string[] = [
  'is out',
  'is now streaming',
  'is now available',
  'is now out',
  'is now live',
  'is finally out',
  'is finally here',
  'is finally available',
  'is here',
  'is live',
  'out now',
  'is streaming',
  'is on youtube',
  'is on netflix',
  'is on crunchyroll',
  'dropped on',
  'is available',
  'is up',
  'has dropped',
  'premiered',
]

/**
 * Playback verbs with the space separating them from the title.
 */
export const PLAYBACK_VERB_PREFIXES: readonly string[] = ['watch ', 'stream ']

/**
 * Opening words of a comma-separated introduction before a title.
 */
export const RELEASE_INTRO_PREFIXES: readonly string[] = [
  'after ',
  'finally,',
  'today,',
]

/**
 * Words preceding a possessive season reference before a title.
 */
export const SEASON_QUALIFIERS: readonly string[] = [
  'this',
  'last',
  'next',
  'the previous',
]

/**
 * Capture the opening subject of an unnumbered live announcement.
 */
export const RE_LIVE_PREMIERE_TITLE =
  /^([a-z][a-z0-9'’ -]{0,59}) is (?:now )?live\b/iu

/**
 * Match an invitation to watch the full show or series.
 */
export const RE_FULL_SHOW_INVITATION =
  /\bwatch (?:the )?full (?:show|series)\b/iu

/**
 * Capture the episode number, episode title and series before a channel credit.
 */
export const RE_CHANNEL_EPISODE_HEADING =
  /(?:^|#(?:shortdrama|dramaseries|webseries)\s+)(?:ep\.?|episode)\s*(\d+)\s*:\s*([^\s|《》][^|《》\n]{0,59}?)\s*\|\s*([^\s|《》][^|《》\n]{0,59}?)\s*\|\s*(?=[^|\n]{1,60}\b(?:series|studios?|tv|channel)\s*$)/iu

/**
 * Capture the uppercase name, intervening copy and episode completed by the creator.
 */
export const RE_CREATOR_COMPLETION_HEADING =
  /^([A-Z][A-Z '’-]{2,59})\s*🎬([^🎬\n]{0,180}?)I just completed Episode (\d+) of my /u

/**
 * Capture a bracketed English title before an episode number.
 */
export const RE_BRACKETED_ENGLISH_TITLE =
  /^\[([A-Za-z][A-Za-z '’-]{1,59})\]\s*(?=EP(?:isode|\.)?\s*\d)/iu

/**
 * Capture the title and episode from a bracketed EP field with trailing details.
 */
export const RE_BRACKETED_EP_CODE =
  /\[([A-Za-z][A-Za-z '’-]{1,59})\s+EP:(\d+)\s+[^\]\n]+\]/iu

/**
 * Capture the episode code and dash-delimited name after promotional copy.
 */
export const RE_AI_BL_RELEASE_TITLE =
  /^〖AI\/BL〗(EP\.?\d+)\s+“[^”\n]+”\s*\p{Extended_Pictographic}\uFE0F?—([A-Za-z ]{2,60})—/iu

/**
 * Allow letters, digits and title punctuation in an English release heading.
 */
export const RE_ENGLISH_TITLE_CHARACTERS = /^[A-Za-z0-9 .’':-]+$/u

/**
 * Match one decorative icon with an optional emoji presentation selector.
 */
export const RE_SINGLE_ICON = /^\p{Extended_Pictographic}\uFE0F?$/u

/**
 * Channel credits, creator announcements and bracketed episode headings require one of these delimiters.
 */
export const RE_ENGLISH_HEADING_HINT = /[|[🎬]/u
