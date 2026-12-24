/**
 * Capture a series name repeated immediately before the episode.
 */
export const RE_DUPLICATED_SERIAL_TITLE =
  /^([\p{Script=Han}]{2,30})\s+\1(?=第\d+集)/u

/**
 * Detect numbered episode labels in English, French or Spanish.
 */
export const RE_MULTILINGUAL_EPISODE_HINT =
  /(?:\bep(?:isode|[.])?\s*\d|épisode\s+\d|capítulo\s+\d)/iu

/**
 * Capture the published number repeated after a quoted title.
 */
export const RE_REPEATED_PUBLICATION_NUMBER =
  /第([一二三四五六七八九十\d]+)話公開しました(?=[^「」\n]{0,400}「[^「」\n]+」第\1話)/u

/**
 * Capture the series, episode and following quoted subtitle.
 */
export const RE_BRACKETED_SERIAL_EPISODE =
  /〖([^〖〗\n]{2,60})\s+第(\d+)話〗\s*[『「]([^『』「」\n]+)[』」]/u

/**
 * Capture the name between a short drama label and a numbered subtitle.
 */
export const RE_JAPANESE_SHORT_DRAMA_TITLE =
  /ショートドラマ\s+([^\s「」『』]{2,60})\s+(?=第[\d一二三四五六七八九十]+話「)/u

/**
 * Capture both parts of the dash-separated title before a numbered subtitle.
 */
export const RE_DASHED_JAPANESE_HEADING =
  /^([\p{L}\d]{2,30} — [^—\n]{1,25}) — (?=第\d+話「)/u

/**
 * Match a quoted business venture in a launch announcement.
 */
export const RE_BUSINESS_ANNOUNCEMENT =
  /『[^『』\n]{2,20}事業』(?=も始めました)/u

/**
 * Detect a Japanese episode label with Arabic digits.
 */
export const RE_JAPANESE_EPISODE_NUMBER = /第\d+話/u

/**
 * Detect a field separator followed by an English episode marker.
 */
export const RE_DELIMITED_EP_HINT = /[|:—–,]\s*Ep/i

/**
 * Capture an uppercase series separated from its episode by punctuation.
 */
export const RE_UPPERCASE_SERIAL_TITLE =
  /(?:^|[.!?]\s+|\p{Extended_Pictographic}\uFE0F?\s+)([A-Z][A-Z\d'-]*(?: [A-Z\d'-]+){1,8})\s*[|:—–,]\s*(?=E[pP](?:isode|ISODE|\.)?\s*\d)/u

/**
 * Capture a leading Latin title before a dash and episode code.
 */
export const RE_DASHED_LATIN_TITLE =
  /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?(\p{Script=Latin}[\p{Script=Latin}\d’' -]{1,59})\s+[-—–]\s+(?=EP(?:ISODE|\.)?\s*\d)/iu

/**
 * Capture the series, season and episode from separate S and EP fields.
 */
export const RE_SERIAL_SEASON_CODE =
  /^([\p{L}][\p{L}\d’' -]{1,59})\s+S(\d+)\s+EP\.?\s*(\d+)\b/iu

/**
 * Capture the curly-quoted title before a numbered episode.
 */
export const RE_CURLY_QUOTED_SERIAL = /“([^“”\n]{2,60})”\s+(?=Episode\s*\d)/iu

/**
 * Capture the episode and quoted title after a series introduction.
 */
export const RE_QUOTED_SERIES_EPISODE =
  /Episode (\d+) of (?:[\w-]+ )?series "([^"\n]{2,60})"/iu

/**
 * Capture the quoted series and Spanish chapter number.
 */
export const RE_SPANISH_EPISODE = /"([^"\n]{2,60})"\s*\|\s*Capítulo (\d+)/iu

/**
 * Capture the uppercase series and French episode number.
 */
export const RE_FRENCH_EPISODE =
  /([A-Z]+(?: [A-Z]+){1,8})\s+[–—-]\s+Épisode (\d+)/u

/**
 * Capture the name and episode after an introductory icon.
 */
export const RE_ICON_SERIAL_EPISODE =
  /\p{Extended_Pictographic}\uFE0F?\s*([A-Za-z\d' &-]{2,60}): Episode (\d+)/u

/**
 * Capture the leading uppercase title and icon before a later episode label.
 */
export const RE_UPPERCASE_ICON_TITLE =
  /^([A-Z]+(?: [A-Z]+){1,8})\s+(\p{Extended_Pictographic})(?=[^\n]{0,300}\bepisode \d+:)/u

/**
 * Detect follow invitations or future release wording.
 */
export const RE_SERIAL_FOLLOWUP_HINT = /follow|coming/iu

/**
 * Dashed, quoted and season-prefixed serial titles require punctuation or a season code.
 */
export const RE_SERIAL_TITLE_HINT = /[-—–“"]|s\d/iu
