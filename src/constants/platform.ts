/**
 * Detect numbered episode or part labels in platform posts.
 */
export const RE_PLATFORM_EPISODE_HINT = /\b(?:episode|ep\.?|part)\s*\d/iu

/**
 * Match a suggested playback starting point.
 */
export const RE_WATCH_FROM_EPISODE = /\bWatch from EP(?:isode|\.)?\s*\d+\b/iu

/**
 * Capture the episode and title before a production credit.
 */
export const RE_CREDITED_EPISODE_TITLE =
  /^Episode (\d+) - ([A-Za-z][A-Za-z '’-]{1,59}?) (?=Created (?:using|for|with)|"[^"]+" Made with)/u

/**
 * Capture the episode and uppercase series before credits or a release notice.
 */
export const RE_UPPERCASE_EPISODE_OF =
  /\bEpisode (\d+) of ([A-Z][A-Z '-]{1,59}?)(?=: [A-Z ]+,| is here\b)/u

/**
 * Capture the series and episode in a platform-exclusive viewing invitation.
 */
export const RE_EXCLUSIVE_PLATFORM_TITLE =
  /\bWatch ([A-Z][A-Za-z '’-]{1,59}?) (?:[–—-] )?Episode (\d+)(?= (?:now )?only on\b)/u

/**
 * Capture the sentence separator, title and episode before platform or genre details.
 */
export const RE_PLATFORM_RELEASE_HEADING =
  /([.!?]\s+(?:\p{Extended_Pictographic}\s+)?)([A-Z][A-Za-z '’-]{1,59}) [–—] (?:Episode|Ep\.) (\d+)(?= Now on| An AI short drama)/u

/**
 * Capture an uppercase series at the start of the post and the following episode number.
 */
export const RE_UPPERCASE_EPISODE_TITLE =
  /^([A-Z][A-Z \d]{2,59}) Episode (\d+)\b/u

/**
 * Capture the title and number separated by an icon, excluding episode-of constructions.
 */
export const RE_ICON_EPISODE_TITLE =
  /^([A-Za-z '’-]{2,60}) \p{Extended_Pictographic}\uFE0F? Episode (\d+)\b(?! of )/u

/**
 * Capture the newly released number repeated after a Chinese title.
 */
export const RE_REPEATED_DROP_NUMBER =
  /^Episode (\d+) just dropped(?=.{0,180}《[^》]+》第\1集)/u

/**
 * Capture the numbered title ending and the rest of the same line.
 */
export const RE_CHINESE_EPISODE_LINE = /(》第\d+集)(.*)/u

/**
 * Detect playback instructions and part fractions, which allow mixed case.
 */
export const RE_PLATFORM_ACTION_HINT = /Watch from |, part /iu
