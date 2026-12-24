/**
 * Links, account mentions, and zero-width characters.
 */
export const RE_POST_NOISE = /https?:\/\/\S+|@[\w]+|[\u200B-\u200D\uFEFF]/gi

/**
 * Detect a required character of every noise match, including the slash in URLs.
 */
export const RE_POST_NOISE_HINT = /[@/\u200B-\u200D\uFEFF]/

/**
 * Exclude trailers, episode stills, commentary, and clips.
 */
export const RE_EXCLUDED_VIDEO =
  /[预預]告|하이라이트|集\s*reaction\b|番外|特别篇|花絮|EP\s*\d+\s+[剧劇]照|鋭意制作中|予告編|メインテーマ[「◆]|第\d+部より(?:[。.\s]|$)|[◆」]の裏側|混剪|解说|片段|预览/iu

/**
 * Exclude numbered parts after episode units or nonletters, preserving words ending in Part.
 */
export const RE_NUMBERED_PART = /(?:[集话話回]|(?<!\p{L}))part[ -]*\d/iu

/**
 * Short drama and comic drama tags in simplified or traditional Chinese.
 */
export const RE_DRAMA_LABEL = /(?:短剧|漫剧|短劇|漫劇)/

/**
 * Capture the series hashtag before an episode number.
 */
export const RE_SERIES_TAG = /#([^#\s/]+)\s*\/?\s*$/

/**
 * Hashtag delimiters surrounding a title.
 */
export const RE_OUTER_HASH = /^#|#$/g

/**
 * Trailing comma in a title.
 */
export const RE_TRAILING_COMMA = /,$/

/**
 * Prompts to visit a profile, download a file, or follow a link.
 */
export const RE_DOWNLOAD_PROMPT =
  /^(?:点击|点开|前往|下载|主页|更多精彩|关注).*(?:主页|链接|下载|app|精彩)/i

/**
 * Capture the series and episode of a holiday special.
 */
export const RE_HOLIDAY_SPECIAL =
  /(?:^|\s)([\p{Script=Han}]{2,16})[^\p{L}\d\s]{0,4}(?:新春|春节|新年)特辑\s*(第.{1,5}集)[—-]+《/u

/**
 * Match hashtags made of Unicode letters, ASCII digits, and underscores for title comparisons.
 */
export const RE_HASHTAG = /#[\p{L}\d_]+/gu

/**
 * Trailing punctuation to strip from a series hashtag before an episode number.
 */
export const SERIES_TAG_TRAILING_PUNCTUATION: ReadonlySet<string> = new Set([
  '.',
  ',',
  '!',
  '?',
  '。',
  '！',
  '？',
])

/**
 * Match a full hashtag token up to whitespace or the next hash.
 */
export const RE_HASHTAG_TOKEN = /#[^#\s]+/gu

/**
 * Capture the publisher tag before the short drama suffix.
 */
export const RE_DRAMA_PUBLISHER_TAG = /^(#.+)短剧$/u

/**
 * Match the initial tag to locate the synopsis number immediately after it.
 */
export const RE_LEADING_HASHTAG = /^#[^#\s]+/u

/**
 * Capture the initial letters, digits and underscores of a series tag.
 */
export const RE_HASHTAG_NAME = /^([\p{L}\d_]+)/u

/**
 * Capture a repeated title and author reference between its occurrences.
 */
export const RE_SAME_AUTHOR_REFERENCE =
  /《([^《》\n]+)》同作者([^《》\n]*)《\1》里/gu

/**
 * Preserve the extended episode label when a full version follows.
 */
export const RE_EXTENDED_CLIP_LABEL =
  /(\d+集\+加长[,。])加长片段(?=[\s\S]*完整版)/u

/**
 * Capture a title repeated across category brackets and book title marks.
 */
export const RE_REPEATED_DRAMA_TITLE =
  /〖([^〖〗\n]{1,60})〗\s*(?:AI)?[短漫]剧\s*《\1》/iu

/**
 * Match quoted source material in adaptation descriptions.
 */
export const RE_QUOTED_SOURCE_REFERENCE =
  /(?:来自|把|做成)「[^「」\n]+」(?=的|做成|\p{Extended_Pictographic})/gu

/**
 * Match quoted navigation instructions for links or downloads.
 */
export const RE_QUOTED_DOWNLOAD_PROMPT =
  /「(?:点击|点开|前往)[^「」\n]*(?:链接|下载)[^「」\n]*」/gu

/**
 * Match finale and subtitle badges before a book title.
 */
export const RE_LEADING_EDITION_BADGE =
  /〖(?:大[结結]局(?:完整版)?|ENG SUB)〗(?=[^\n]*《)/gi

/**
 * Match a closing title mark and the following finale badge.
 */
export const RE_TRAILING_FINALE_BADGE = /》\s*〖大[结結]局(?:完整版)?〗/g

/**
 * Capture a number between a title and a pipe-delimited drama description.
 */
export const RE_DRAMA_PIPE_NUMBER = /》(\d{2,3})(?=\|[\s\S]*(?:短剧|漫剧))/u

/**
 * Capture a one- or two-digit episode before a Chinese synopsis with an AI drama tag.
 * Exclude units, dates and counts immediately following the number.
 */
export const RE_AI_DRAMA_SYNOPSIS_NUMBER =
  /》(0[1-9]|[1-9]\d?)(?=\s*(?![分秒点时月日年集话季部期天万个元号])\p{Script=Han}{2}[\s\S]*#ai(?:短|漫)?[剧劇](?:\s|$))/iu

/**
 * Detect the author, clip, quotation or title marks required by reference cleanup.
 */
export const RE_TITLE_REFERENCE_HINT = /同作者|加长片段|[〖「]|》第/u

/**
 * Detect fields, brackets, title endings and holiday specials handled after release formatting.
 */
export const RE_FINAL_HEADING_HINT = /[|〖》]|剧名|特辑/u
