/**
 * Match adjacent completion and season labels.
 */
export const RE_COMPLETE_SEASON_LABEL = /〖完[结結]〗〖S\d+〗/iu

/**
 * Capture the Chinese series name and completed season number.
 */
export const RE_COMPLETE_SEASON_HEADING =
  /^([\p{Script=Han}]{2,40})\s*〖完[结結]〗〖S(\d+)〗/iu

/**
 * Detect numeric and Roman episode labels in archive posts.
 */
export const RE_ARCHIVE_EPISODE_HINT =
  /\be(?:pisode|p\.?|(?=\d))\s*#?(?:\d|I+\b|IV\b|V\b)/iu

/**
 * Capture the episode field and hashtag-confirmed Chinese translation.
 */
export const RE_TRANSLATED_ARCHIVE_TITLE =
  /〖[A-Za-z' -]+〗(\s*EP\d+[^〖〗\n]{0,80})〖([\p{Script=Han}]{2,30})〗(?=[^\n]{0,200}#\2(?:\s|$))/u

/**
 * Capture adjacent uppercase and Han titles before a Chinese episode.
 */
export const RE_JOINED_BILINGUAL_TITLE =
  /^([A-Z]+(?: [A-Z]+)+)([\p{Script=Han}]{2,30})(?=第[一二三四五六七八九十\d]+集)/u

/**
 * Preserve the closing title mark before a full-series count.
 */
export const RE_COMPLETE_EPISODE_COUNT =
  /([》〗])\s*[一二三四五六七八九十\d]+集全集/u

/**
 * Capture a repeated title and the endpoints of its available range.
 */
export const RE_REPEATED_ARCHIVE_TITLE =
  /^([\p{Script=Han}]{2,30})\s+\1(\d+)-(\d+)有全集/u

/**
 * Capture the title and short episode code confirmed by an AI series tag.
 */
export const RE_TAGGED_AI_EPISODE =
  /^([A-Z][A-Za-z' -]{1,59}) e(\d+)\b(?=[^\n]*#ai(?:series|drama)\b)/iu

/**
 * Capture the title sentence and following episode number before a free notice or tag.
 */
export const RE_SENTENCE_EPISODE_TITLE =
  /(?:^|[.!?]\s+|\p{Extended_Pictographic}\uFE0F?\s+)([A-Z][A-Za-z'-]*(?: [A-Za-z'-]+){1,10})\. Episode (\d+)\b(?= is free|\s+#)/u

/**
 * Capture the uppercase series promoted on X.
 */
export const RE_WATCH_ON_X = /^Watch ([A-Z]+(?: [A-Z]+){1,8}) on X\b/u

/**
 * Capture the episode and series before a description of the production.
 */
export const RE_INTRODUCED_SERIES =
  /\bEp(?:isode)? #?(\d+) of ([A-Z][A-Za-z' -]{2,58}), (?=our new|an AI-generated)/u

/**
 * Capture each episode number introduced by a hash.
 */
export const RE_HASHED_EPISODE_NUMBER = /\bEpisode #(\d+)/gu

/**
 * Capture the episode and title separated by a pipe, allowing a finale label.
 */
export const RE_PIPE_FINALE_HEADING =
  /^Episode (\d+)(?: \(FINALE\))? \| ([A-Za-z][A-Za-z' -]{1,58})(?=\p{Extended_Pictographic}|$)/u

/**
 * Capture an uppercase title and Roman episode number before a colon.
 */
export const RE_ROMAN_EPISODE_HEADING =
  /^([A-Z]+(?: [A-Z]+){1,8}) Episode (I{1,3}|IV|V):/u

/**
 * Capture the Thai title followed by season and episode codes.
 */
export const RE_THAI_SEASON_HEADING = /^([\p{Script=Thai}]+) SS(\d+) EP(\d+)\b/u

/**
 * Capture season, episode, intervening text and Thai title tag.
 */
export const RE_THAI_SEASON_TAG =
  /^SS(\d+) EP(\d+) ([^#\n]+)#([\p{Script=Thai}]+)/u

/**
 * Capture the episode, total and Thai series after a parenthesized fraction.
 */
export const RE_THAI_EPISODE_FRACTION =
  /^\(EP\.?(\d+)\/(\d+)\) ([\p{Script=Thai}]+)\s/u

/**
 * Capture the series tag, main episode number and quoted subtitle.
 */
export const RE_TAGGED_MAIN_EPISODE =
  /^#([^#\s]+)\s+本編第(\d+)回「([^「」\n]+)」/u

/**
 * Capture the katakana name before the anime label and episode.
 */
export const RE_KATAKANA_ANIME_TITLE =
  /^([\p{Script=Katakana}ー]{2,24})アニメ(?=第\d+話です)/u

/**
 * Capture the series and episode number inside Japanese title marks.
 */
export const RE_QUOTED_ARCHIVE_EPISODE = /『([^『』\n]{2,60})\s+第(\d+)話』/u

/**
 * Capture the Japanese name before an icon and a numbered subtitle.
 */
export const RE_EMOJI_SEPARATED_TITLE =
  /(?:^|\s)([\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}ー]{2,40})\s+\p{Extended_Pictographic}\uFE0F?\s+(?=第\d+話「)/u

/**
 * Identify a quoted heading introducing a previous episode recap.
 */
export const RE_QUOTED_RECAP_HEADING =
  /^「[^「」\n]+」\s*第\d+話\d?\s+前回(?:\(引用\))?までのあらすじ/u

/**
 * Detect bilingual titles, complete collections and repeated range endpoints.
 */
export const RE_ARCHIVE_COLLECTION_HINT = /〖|^[A-Z]|[集有]全集|从第|#第/u

/**
 * Check for a required literal from each numbered heading rule.
 * Only the tagged single-letter episode code accepts both cases.
 */
export const RE_ARCHIVE_TITLE_HINT =
  / [eE]\d|\. Episode |^Watch |, (?:our new|an AI-generated)|Episode #| \| | Episode [IV]|SS\d|^\(EP/u

/**
 * Check the separator and numbered subtitle before scanning for a Japanese title.
 */
export const RE_ARCHIVE_ICON_HINT =
  /\s\p{Extended_Pictographic}\uFE0F?\s+第\d+話「/u
