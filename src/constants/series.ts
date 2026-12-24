/**
 * Minimum length in UTF-16 code units, including the hash, for a tag confirming an episode-first title.
 */
export const MIN_SERIES_HASHTAG_LENGTH = 3

/**
 * Phrases ending in a video category followed by `的`.
 */
export const RE_INCOMPLETE_SERIES_NAME = /(?:短剧|漫剧|动画|视频|连续剧)的\s*$/

/**
 * Punctuation, resolutions, model versions and standalone playback instructions excluded from unquoted titles.
 */
export const RE_INVALID_PLAIN_NAME =
  /[#《》【】〖〗,!?。！？]|\d{3,4}p\b|\b[48]k\b|seedance\s*\d|^(?:you can )?(?:watch|stream)$/i

/**
 * Decorations, promotional phrases, and category tags before titles.
 */
export const RE_SERIES_PREFIX =
  /^[^\p{L}\d]*(?:(?:原创|热门|真人|精品|AI)*(?:[短漫]剧|短片)[\s:|·-]*)?/iu

/**
 * Trailing title separators and whitespace.
 */
export const RE_SERIES_SUFFIX = /[\s:|·_/–—-]+$/u

/**
 * Letters or Han characters in any language.
 */
export const RE_LETTER = /[\p{L}]/u

/**
 * Category suffixes for short drama recommendations and collections.
 */
export const RE_DRAMA_COLLECTION_SUFFIX =
  /(?:短剧|漫剧)(?:爽片|推荐|合集|精选)$/

/**
 * Standalone category, update, or promotional phrases.
 */
export const RE_GENERIC_SERIES_NAME =
  /^(?:AI)?(?:创作者[^#\s]*计划|短剧|漫剧|全集|完整版|更新|第|今日更新|持续更新|精彩继续|高清|大结局)$/i

/**
 * Candidate titles with paired punctuation intact.
 */
export const RE_BRACKETED_NAME =
  /《[^《》\n]+》|『[^『』\n]+』|「[^「」\n]+」|【[^【】\n]+】|〖[^〖〗\n]+〗/g

/**
 * Standalone bracketed categories, including paired lead roles with a genre, part labels and promotions.
 */
export const RE_BRACKETED_LABEL =
  /^(?:AI)?(?:剧|短剧|漫剧|全集|完整版|上|中|下|新剧上线|双男主|(?:古风|现代|都市|古装)?(?:BL|GL)?双[男女]主[短漫]剧)$/i

/**
 * Identify bracketed headings, category labels and download instructions.
 */
export const RE_OPENING_BRACKET = /^[【〖]/

/**
 * Capture the series hashtag before the genre field.
 */
export const RE_SERIES_NAME_FIELD = /剧名\s*:\s*#([^#\s]+)(?=\s+类型\s*:)/

/**
 * Capture an unquoted series name in a 名称 field followed by the total episode count.
 */
export const RE_NAME_FIELD = /名称:\s*([^\s#《》]+)(?=\s+\[?全\d+集)/u

/**
 * Match nonempty single-line text enclosed in Japanese corner brackets.
 */
export const RE_CORNER_QUOTE = /「[^「」\n]+」/gu

/**
 * Capture the text before a closing title mark and a numbered episode for hashtag verification.
 */
export const RE_MISSING_OPENING_TITLE_MARK = /^([^《》\n]{1,60})》第\d+集/u

/**
 * Capture the name field before a pipe and episode number, preserving commas.
 */
export const RE_PIPE_DELIMITED_SERIES_NAME =
  /[剧劇]名\s*:\s*([^|《》\n]+?)\s*\|(?=\s*第\s*\d+集)/u

/**
 * Capture the title between the FULL label and the heart in a complete-series promotion.
 */
export const RE_FULL_SERIES_PROMOTION =
  /〖[^〗\n]*(?:漫画|动漫|短剧)[^〗\n]*〗\s*全集\s*FULL\s*-\s*([^💝《》\n]+)💝/iu

/**
 * Match a hash followed by 2 to 60 letters or digits up to whitespace or the end of the post.
 */
export const RE_SERIES_HASHTAG_CANDIDATE = /#[\p{L}\d]{2,60}(?=\s|$)/gu

/**
 * Capture the repeated emoji and the title it encloses before an episode number.
 */
export const RE_EMOJI_FRAMED_TITLE =
  /^(\p{Extended_Pictographic}\uFE0F?)([^《》\n]{1,60}?)\1(?=\s*第\d+集)/u

/**
 * Capture the leading hashtag before an originality label or a collection subtitle and EP range.
 */
export const RE_SLASH_DELIMITED_TITLE =
  /^#([^#/\s]+)\s*\/\s*(?:独家原创|[^/#\n]{1,30}(?=\s*\/\s*EP\d+[-–](?:EP)?\d+合[辑輯]))\s*\/\s*(?=EP\d)/iu

/**
 * Match the boundary between adjacent book titles.
 */
export const RE_ADJACENT_TITLE_MARKS = /》\s*《$/u

/**
 * Match a second book title introduced by a conjunction or comma.
 */
export const RE_COORDINATED_TITLE = /^\s*(?:与|和|、|,)\s*《/u

/**
 * Identify titles beginning with either Japanese corner quote.
 */
export const RE_OPENING_CORNER_QUOTE = /^[『「]/u

/**
 * Capture an unbroken name after a single masked field.
 */
export const RE_NAME_AFTER_PLACEHOLDER = /^◆([^◆\s]{2,})$/u

/**
 * Match standalone AU labels attached to uppercase or Chinese names.
 */
export const RE_ALTERNATE_UNIVERSE_LABEL =
  /^(?:[A-Z]+au|\p{Script=Han}+(?:AU|au))$/u

/**
 * Match creator announcements and genre labels preceding a series name.
 */
export const RE_RELEASE_LEAD_IN =
  /^(?:(?:(?:i|we)(?:['’]ve| have)? (?:just |finally )?|just |finally )(?:posted|released|uploaded|dropp?ed)|shortdrama|dramaseries|webseries)$/iu

/**
 * Detect Han script in a candidate line.
 */
export const RE_HAN_CHARACTER = /\p{Script=Han}/u

/**
 * Split candidate fields at whitespace or heading delimiters.
 */
export const RE_SERIES_FIELD_SEPARATORS = /[\s:|=]+/gu

/**
 * Match an isolated number enclosed in lenticular brackets.
 */
export const RE_BRACKETED_NUMBER = /^〖\d+〗$/u

/**
 * Identify a book title immediately followed by an English episode code.
 */
export const RE_QUOTED_EP_HEADING = /^《[^》]+》\s*EP\d/iu

/**
 * Match a colon or pipe separating fields in an unquoted heading.
 */
export const RE_TITLE_FIELD_SEPARATOR = /[:|]/u

/**
 * Detect a space separating Han characters within a candidate.
 */
export const RE_SPACED_HAN_CHARACTERS = /\p{Script=Han}\s+\p{Script=Han}/u

/**
 * Detect a compact episode code with an optional period.
 */
export const RE_COMPACT_EP_HINT = /ep\.?\d/i

/**
 * Capture the episode code, original name and bracketed translation.
 */
export const RE_TRANSLATED_EP_HEADING =
  /^(EP\.?\d{1,4})\s+([^〖〗《》\n]+)〖([^〖〗\n]{1,60})〗/iu

/**
 * Match a leading AI drama badge when an episode follows.
 */
export const RE_AI_DRAMA_BADGE =
  /^\[AI (?:BL )?Drama\]\s+(?=[^\n]{1,60}\s+EP\.?\d)/iu

/**
 * Capture the bracketed title following an AI drama label.
 */
export const RE_BRACKETED_AI_DRAMA =
  /^[—-]?\s*AI (?:BL )?Drama\s*[—|:-]\s*\[\s*([^\]\n]+?)\s*\](?=\s*EP\.?\d)/iu

/**
 * Capture the angle-quoted title before an optional icon and episode code.
 */
export const RE_ANGLE_QUOTED_EP_TITLE =
  /〈([^〈〉\n]+)〉(?=\s*\p{Extended_Pictographic}?\s*EP\.?\d)/iu

/**
 * Match a book title containing Hangul before an episode code.
 */
export const RE_HANGUL_EP_HEADING =
  /《(?=[^《》\n]*\p{Script=Hangul})[^《》\n]+》\s*EP\.?\d/iu

/**
 * Preserve the numbered heading before an unnumbered translated title.
 */
export const RE_TRANSLATED_EP_SUFFIX =
  /(》\s*EP\.?\d+)\s+(?:《[A-Za-z][^《》\n]*》|「[^「」\n]+」)(?!\s*(?:第|EP|S\d+E|\d+集))/iu

/**
 * Match edition and update notes inside square brackets following an episode.
 */
export const RE_EPISODE_RELEASE_NOTE =
  /^(?:(?:完整|高清|超清|未[删刪][减減]|完整未[删刪][减減])版|(?:全(?:系列|[剧劇]|集)|持[续續])更新|更新至第?\d+集)$/u
