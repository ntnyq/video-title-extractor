/**
 * Capture the start and end of a serialized range after a title.
 */
export const RE_SERIAL_RANGE_SUFFIX = /》(\d{1,3})-(\d{1,3})连载/u

/**
 * Capture a single episode digit before tagged comic download links.
 */
export const RE_DOWNLOAD_EPISODE_SUFFIX =
  /》(\d)(?= +(?:迅雷|百度|夸克):.*#ai漫剧)/iu

/**
 * Match the update notice before a book title.
 */
export const RE_ANOTHER_EPISODE_NOTICE = /又更了一集(?= +《)/u

/**
 * Capture the square-bracketed name before a Chinese episode number.
 */
export const RE_SQUARE_BRACKETED_DRAMA =
  /^\[([^[\]\n]{2,60})\](?=\s*第[\d一二三四五六七八九十]+集)/u

/**
 * Capture the leading bracketed title and its dash-separated episode label.
 * The separator establishes the title boundary even without a following hashtag.
 */
export const RE_DASHED_BRACKETED_EPISODE =
  /^〖([^〖〗《》\n]{2,60}?)\s*[-–—]\s*(第\s*[0-9一二三四五六七八九十百零〇两]{1,6}\s*集)〗/u

/**
 * Capture the name and Chinese episode label inside one pair of brackets.
 */
export const RE_BRACKETED_DRAMA_EPISODE =
  /〖([^〖〗\n]{2,60}?)(第[\d一二三四五六七八九十]+集)〗(?=\s*#)/u

/**
 * Capture the episode code and part separated by an underscore.
 */
export const RE_UNDERSCORE_EPISODE_PART = /(EP\.?\d+)_([上中下])集(?=\s|$)/iu

/**
 * Preserve the title before quoted dialogue in a full video profile notice.
 */
export const RE_PROFILE_QUOTED_DIALOGUE =
  /^(《[^《》\n]+》)\s*「[^「」\n]+[。!?]」(?=[\s\S]*完整版点主页)/u

/**
 * Capture the quoted AI series name immediately before an episode code.
 */
export const RE_QUOTED_AI_SERIES =
  /(?:AI series|AI drama)\s+“([^“”\n]+)”(?=\s+EP\.?\s*\d)/iu

/**
 * Match Japanese wording for the duration of each episode.
 */
export const RE_PER_EPISODE_DURATION = /は1話\d+分の/gu

/**
 * Capture the genre tags and following title tag before a numbered description.
 */
export const RE_DRAMA_CATEGORY_TAGS =
  /^(?:#duanju\s+)?((?:#[^#\s]*[短漫]剧\s+){2,})#([^#\s]+)(?=\s+[^#\n]+第[\d一二三四五六七八九十]+集[。.]?$)/iu

/**
 * Detect hyphenated or dotted episode codes in shared posts.
 */
export const RE_PUNCTUATED_EP_HINT = /EP[-.]/i

/**
 * Capture the Han title and episode number before an update or field boundary.
 */
export const RE_HYPHENATED_EPISODE_UPDATE =
  /([\p{Script=Han}]{2,60})EP-(\d{1,4})(?=加更|更新|\s|$)/iu

/**
 * Capture the uppercase and Korean titles before a dotted episode code.
 */
export const RE_ENGLISH_KOREAN_TITLE =
  /(?:^|\s)([A-Z][A-Z ]{1,58})\s+([\p{Script=Hangul} ]{2,60})\s+(?=EP\.\d)/u

/**
 * Shared releases require a title suffix, a Chinese episode label, a quoted English name or a Japanese duration.
 */
export const RE_SHARED_POST_HINT = /[》集“は]/u
