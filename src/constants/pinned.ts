/**
 * Capture an opening release number repeated after the series title.
 */
export const RE_REPEATED_JAPANESE_RELEASE =
  /^ついに第(\d+)話、公開(?=[^話]{1,100}』第\1話)/u

/**
 * Capture the first numbered episode and all remaining text.
 */
export const RE_JAPANESE_EPISODE_TAIL = /(第\d+話)([\s\S]*)/u

/**
 * Match production, catch-up and preview references to other episodes.
 */
export const RE_OTHER_EPISODE_NOTICE =
  /第\d+話(?:も鋭意制作中|から続けて見て|予告)/gu

/**
 * Capture the Latin-script heading and Japanese episode label before a subtitle.
 */
export const RE_LATIN_JAPANESE_HEADING =
  /^(\p{L}+(?: [A-Za-z]+)+) (第\d+話)\s*「/u

/**
 * Capture the bracketed title, intervening hashtags and episode label.
 */
export const RE_TITLE_WITH_TAGS = /^〖([^〗]+)〗 ((?:#[^\s]+\s+)+)(第\d+話)/u

/**
 * Capture the series and episode code following a daily release plan.
 */
export const RE_DAILY_RELEASE_PLAN =
  /「([^「」]+)」全\d+話\s*先行\d+話を今日から1日\d+話公開。\s*EP\.(\d+)/u

/**
 * Match a decorative icon before a compact episode heading.
 */
export const RE_EPISODE_INTRO_ICON =
  /\p{Extended_Pictographic}\uFE0F?(?=\s+episode\d+:)/iu

/**
 * Match the trailer introduction before a numbered episode.
 */
export const RE_NUMBERED_TRAILER_PREFIX = /\bTrailer for (?=Episode \d+)/iu

/**
 * Capture the episode and series before a live notice or exclamation mark.
 */
export const RE_EPISODE_OF_LIVE_TITLE =
  /^Episode (\d+) of ([\p{L} ’'-]{2,60}?)(?: is (?:up|here|live)\b|!)/iu

/**
 * Capture the episode, series and dash-separated subtitle in a release quote.
 */
export const RE_QUOTED_RELEASE_SUBTITLE =
  /Episode (\d+) is here:\s*[“"]([^"”\n]+?) - ([^"”\n]+)["”]/iu

/**
 * Capture the series and episode used for an art style experiment.
 */
export const RE_ART_STYLE_EPISODE =
  /^(?:Tested|Trying|Tried) (?:a )?new (?:art )?style on ([\p{L} ]{2,60}) episode (\d+),/iu

/**
 * Capture the closing title mark with its episode and the remaining post.
 */
export const RE_CHINESE_EPISODE_TAIL = /(》第\d+集)([\s\S]*)/u

/**
 * Match promises and next-day releases for later episodes.
 */
export const RE_FUTURE_EPISODE_PROMISE =
  /I can[’']t wait to show you episode \d+|episode \d+ drops tomorrow/giu

/**
 * Detect the full episode label required by English notices and release titles.
 */
export const RE_PINNED_EPISODE_WORD = /episode/iu

/**
 * Detect the suffixes that can remove a later Japanese episode number.
 */
export const RE_OTHER_EPISODE_HINT = /話(?:も鋭意制作中|から続けて見て|予告)/u
