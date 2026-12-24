/**
 * Maximum digit count for parsed numeric ordinals and bounded episode codes.
 */
export const MAX_EPISODE_DIGITS = 4

/**
 * Maximum digit count for an episode number without a unit or episode label.
 */
export const MAX_BARE_EPISODE_DIGITS = 3

/**
 * Chinese episode digits indexed by value.
 */
export const CHINESE_DIGITS = '零一二三四五六七八九'

/**
 * Reference source for checking Arabic and Chinese ordinals in season and episode literals.
 */
export const ORDINAL_PATTERN = '[0-9一二三四五六七八九十百零〇两]{1,6}'

/**
 * Capture Chinese range endpoints in groups 1–2, the optional S code in group 3 and English range endpoints in groups 4–5.
 */
export const RE_EPISODE =
  /(?:第\s*|(?<![0-9]))([0-9一二三四五六七八九十百零〇两]{1,6})\s*(?:(?:[集话話回]\s*)?[-~—–至到]\s*第?\s*([0-9一二三四五六七八九十百零〇两]{1,6})\s*)?[集话話回](?!一个)|(?<![a-z0-9])(?:s(\d+)\s*e|ep(?:isode|\.)?)\s*(\d+)(?:\s*[-~—–至到]\s*(?:ep(?:isode)?\s*)?(\d+))?(?![a-z0-9])/gi

/**
 * Single-match variant for callers that only inspect the first episode.
 */
export const RE_FIRST_EPISODE = new RegExp(RE_EPISODE.source, 'i')

/**
 * Capture the season ordinal even when it adjoins a title or episode number.
 */
export const RE_SEASON = /第\s*([0-9一二三四五六七八九十百零〇两]{1,6})\s*季/g

/**
 * Capture the series and season number before a quoted season name followed by an episode.
 */
export const RE_NAMED_SEASON =
  /^(《[^《》\n]+》\s*第\s*[0-9一二三四五六七八九十百零〇两]{1,6}\s*季)\s*《[^《》\n]+》(?=\s*第\s*[0-9一二三四五六七八九十百零〇两]{1,6}\s*[集话話回])/u

/**
 * Markers for complete series, finales, or full-season drops.
 * A count after 全 (e.g. 全三集) describes the entire release.
 */
export const RE_COMPLETE_SERIES =
  /全集|全剧完|完整未删减版|完整版|一口气看完|全\s*[\d一二三四五六七八九十百零两兩]+\s*集/

/**
 * Episode numbers accompanied by a total count.
 */
export const RE_TOTAL_EPISODES =
  /(?:共|全|总计)\s*[\d一二三四五六七八九十百零两]+\s*[集話]/g

/**
 * Combined season and episode code in SxxExx format.
 */
export const RE_SEASON_EPISODE_CODE = /s\d+\s*e\d+/i

/**
 * One to four Arabic digits.
 */
export const RE_ARABIC_DIGITS = /^\d{1,4}$/

/**
 * One to four consecutive Chinese digits.
 */
export const RE_CHINESE_DIGITS = /^[零一二三四五六七八九]{1,4}$/

/**
 * Capture hundreds, tens, and units in Chinese ordinals separately.
 */
export const RE_CHINESE_ORDINAL =
  /^(?:([一二三四五六七八九])百)?(?:([一二三四五六七八九]?)十|零)?([一二三四五六七八九])?$/

/**
 * Capture standalone two- or three-digit episode numbers.
 */
export const RE_BARE_EPISODE = /(?:◆[ _-]*|\s+)(\d{2,3})(?=\s*(?:#|$))/

/**
 * Capture opening, middle, or closing part markers immediately after an episode number.
 */
export const RE_EPISODE_PART = /^[(【]?([上中下])(?:[)】篇部]|$|\s|#)/

/**
 * Capture the episode title after a colon.
 */
export const RE_EPISODE_TITLE = /^:\s*([^#\n!。]+)/

/**
 * Nonconsecutive episode lists or fractional episode numbers.
 */
export const RE_AMBIGUOUS_EPISODES =
  /版\s*\(\s*\d+\s*[,、]\s*\d+|(?:第|ep\.?|s\d+e)\s*[\d一二三四五六七八九十百零两]+\s*(?:、|和|与|&|,|[.])\s*[\d一二三四五六七八九十百零两]+/i

/**
 * Capture short drama numbers marked with `节` or `節`.
 */
export const RE_EPISODE_SECTION = /第([\d一二三四五六七八九十百零两]+)[节節]/g

/**
 * Capture the first and last episode after a title placeholder when 集 is omitted.
 * Both 合集 and 大合集 can follow the range.
 */
export const RE_BARE_EPISODE_RANGE =
  /◆\s*(?:最新)?(\d{1,3})\s*[-~至到]\s*(\d{1,3})(?=$|大?合集|\p{Extended_Pictographic}|[,。!#]|\s+(?:链接|全集|完结|完整版|$))/u

/**
 * Skip season numbers and names between the series and episode, then capture an unnumbered episode title.
 */
export const RE_BRACKETED_EPISODE_TITLE =
  /◆\s*(?:第[\d一二三四五六七八九十]+季(?:\s*:\s*[^◆《》第\n]{1,30})?\s*)?(?:第[\d一二三四五六七八九十百零两]+集|EP(?:isode|\.)?\s*\d+)\s*《([^《》\n]+)》(?!\s*(?:第|EP|S\d+E|\d+集))/i

/**
 * Capture the Chinese ordinal or EP number paired with a URL.
 * X mirrors may omit the path or retain only “st” or “sta” before the ellipsis.
 */
export const RE_LINKED_EPISODE =
  /(?:第\s*([\d一二三四五六七八九十百零〇两]{1,6})\s*集|\bEP\s*(\d{1,4}))\s*[:|👇🔗]?\s*(?:https?:\/\/\S+|x\.com\/\w+\/(?:status\/\d+|(?:sta?)?\.{3})(?=\s|$))/giu

/**
 * Check for a number and URL pair without advancing the archive list scanner.
 */
export const RE_FIRST_LINKED_EPISODE = new RegExp(
  RE_LINKED_EPISODE.source,
  'iu',
)

/**
 * Match a Chinese title and a single episode digit immediately before an AI drama tag.
 */
export const RE_SINGLE_DIGIT_DRAMA_HEADING =
  /^([\p{Script=Han}]{2,30})\s+([1-9])(?=\s+#AI[短漫]剧(?:\s|$))/iu

/**
 * Capture the first episode of a release after a title mark or a dash.
 * Group one holds the Chinese heading’s ordinal and group two holds the EP number.
 * Consume the range endpoint so only links before the first episode qualify as earlier releases.
 */
export const RE_EPISODE_HEADING =
  /(?:[》〗】][\s-]*|^\p{Script=Han}{2,30}\s*-\s*)(?:第\s*([\d一二三四五六七八九十百零〇两]{1,6})\s*(?:[-~—–至到]\s*第?\s*[\d一二三四五六七八九十百零〇两]{1,6}\s*)?集|EP\s*(\d{1,4}))/iu

/**
 * Detect EP, Ep., or Episode followed by the start of a number.
 */
export const RE_ENGLISH_EPISODE_MARKER = /\bep(?:isode|\.)?\s*\d/iu

/**
 * Capture a season number before the Japanese シリーズ label.
 */
export const RE_JAPANESE_SERIES_NUMBER =
  /第\s*([\d一二三四五六七八九十]+)\s*シリーズ/gu

/**
 * Capture the number after シーズン or Season, excluding alphanumeric suffixes.
 */
export const RE_SEASON_LABEL = /(?:シーズン|\bseason)\s*(\d+)(?![a-z\d])/giu

/**
 * Capture a chapter number followed by an em dash.
 */
export const RE_CHAPTER_NUMBER =
  /第([\d一二三四五六七八九十百零两]+)章(?=\s*—)/gu

/**
 * Capture the closing title mark and a standalone P code’s number.
 */
export const RE_PART_CODE = /([〗》])P(\d{1,3})(?=\s|$)/giu

/**
 * Split a space-delimited E code from the end of a quoted title.
 */
export const RE_EMBEDDED_EPISODE_CODE = /《([^《》\n]+?)\s+E(\d{2,3})》/i

/**
 * Roman numerals in episode order. Each index is one less than the episode number.
 */
export const ROMAN_EPISODE_NUMERALS: readonly string[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
]

/**
 * Identify an English episode prefix at the start of a marker.
 */
export const RE_EP_PREFIX = /^ep/iu

/**
 * Match a leading Chinese episode count written in digits or numerals.
 */
export const RE_LEADING_EPISODE_COUNT = /^[\d一二三四五六七八九十百零两]+集/u

/**
 * Check for episode units or English episode and season codes before scanning.
 */
export const RE_POSSIBLE_EPISODE_MARKER = /[集话話回]|ep|s\d/i

/**
 * Match an episode after a title and an optional plain or parenthesized total.
 * The capture groups follow RE_EPISODE in the same order.
 */
export const RE_NUMBERED_TITLE_SUFFIX = new RegExp(
  String.raw`^\s*(?:(?:${RE_TOTAL_EPISODES.source}|\(\s*${RE_TOTAL_EPISODES.source}\s*\))\s*)?(?:${RE_EPISODE.source})`,
  'iu',
)

/**
 * Check for the letters “ep” before processing English episode labels.
 */
export const RE_EP_FRAGMENT = /ep/i

/**
 * Detect possible Chinese, Japanese or Latin season labels.
 */
export const RE_PROGRAM_SEASON_HINT = /[季シs]/iu

/**
 * Detect English or Japanese episode markers in program headings.
 */
export const RE_PROGRAM_EPISODE_HINT = /ep|話/i

/**
 * Check for Japanese or English season notation before normalizing it.
 */
export const RE_SEASON_LABEL_HINT = /[シs]/iu

/**
 * Match the separator between two explicit episode codes that repeat a release range.
 */
export const RE_EPISODE_PAIR_SEPARATOR = /^\s*[,、&]\s*$/u
