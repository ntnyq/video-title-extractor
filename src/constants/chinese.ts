/**
 * Maximum letters in the genre or publisher prefix before 短剧.
 */
export const MAX_DRAMA_LABEL_LENGTH = 12

/**
 * Capture a part number before the author credit.
 */
export const RE_AUTHOR_PART_NUMBER = /》P(\d{1,3})(?=\s*\|\s*作者:)/giu

/**
 * Match the introduction between a series title and a numbered episode title.
 */
export const RE_EPISODE_INTRODUCTION =
  /》,\s*[这這]是(?=第[\d一二三四五六七八九十]+集《)/gu

/**
 * Capture the series, episode label and subtitle inside one pair of book marks.
 */
export const RE_COMBINED_EPISODE_TITLE =
  /《([^《》|\n]+)\|\s*(第[\d一二三四五六七八九十]+(?:集|季\s*EP\d+))\s+([^《》\n]+)》/iu

/**
 * Capture the recommendation label, title and zero-padded episode before a synopsis.
 */
export const RE_RECOMMENDED_DRAMA =
  /^([A-Za-z]+剧(?:首发|独家)推荐)\s+([\p{Script=Han}?!]{2,60})(0\d)(?=\s+(?:主角|剧情|简介))/u

/**
 * Capture the series hashtag before the completed season notice.
 */
export const RE_COMPLETED_DRAMA_TAG =
  /^#ai短剧\s+#成人短剧\s+#([^#\s]+)\s+#[^#\s]+短剧(?=\s+全季已完结)/iu

/**
 * Capture the opening episode description and series tag around an update count.
 */
export const RE_OPENING_UPDATE_TAG =
  /(第\d+集开场[^#\n]{0,30})目前已更新至\d+集\s+#([^#\s]+)\s+#AI短剧/iu

/**
 * Identify a marked title followed by a Chinese ordinal.
 */
export const RE_LEADING_NUMBERED_TITLE = /^《[^《》\n]+》\s*第/u

/**
 * Capture the series tag, optional season label and hyphenated episode number.
 */
export const RE_SEASON_TAG_EPISODE =
  /^#([^#\s《》]{2,60}?)(第[一二三四五六七八九十\d]+季)?\s+EP-(\d{1,3})(?=\s|$)/iu

/**
 * Capture the tag and zero-padded episode before a navigation prompt.
 */
export const RE_TAGGED_LINK_EPISODE =
  /^#([^#\s《》]{2,60})\s+(0[1-9])(?=\s*\|\s*(?:点击|点开|前往))/u

/**
 * Capture a hyphenated title ending in an exclamation before an original drama credit.
 */
export const RE_ORIGINAL_DRAMA_HEADING =
  /^([\p{Script=Han}]{2,20}-[\p{Script=Han}]{2,35}!)(?=第[\d一二三四五六七八九十]+集。\s*(?:个人|個人)?原[创創]短[剧劇])/u

/**
 * Capture the Han name, episode number and part label before a hashtag.
 */
export const RE_NUMBERED_DRAMA_PART =
  /^([\p{Script=Han}]{2,60})(\d{1,3})\s+([上下中])(?=\s+#)/u

/**
 * Capture the leading title hashtag before a slash-delimited genre label.
 */
export const RE_SLASH_DRAMA_TAG =
  /^#([^#\s/]+)\s*\/\s*\p{L}{1,12}短剧\s*\/\s*(?=EP\.?\s*\d)/iu

/**
 * Capture the title tag before a profile reference for the complete sequel.
 */
export const RE_PROFILE_SEQUEL_TAG =
  /^#([^#\s《》]{2,60})\s+完整续集版(?=主页(?:置顶|简介))/u

/**
 * Capture the series tag and description before a full episode profile prompt.
 */
export const RE_PROFILE_EPISODE_TAG =
  /^[\p{L}]{1,12}短剧\s+#([^\s#]+)\s+([^#]*?)完整剧集\s*👉?\s*主页/u

/**
 * Capture the series, pipe-separated subtitle and two-digit episode before tags or decorations.
 */
export const RE_SUBTITLE_BEFORE_EPISODE =
  /^((?:(?:AI)?[短漫][剧劇]\s*)?《[^《》\n]{2,60}》)\s*\|\s*([\p{Script=Han}]{2,30})\s+(0[1-9]|[1-9]\d)(?=\s*(?:#|\p{Extended_Pictographic}|$))/iu

/**
 * Capture a plain series and two-digit episode before a dash and a drama-tagged subtitle.
 */
export const RE_EPISODE_BEFORE_SUBTITLE =
  /^([\p{Script=Han}]{2,30})\s+(0[1-9]|[1-9]\d)\s*[-—–]\s*([\p{Script=Han}]{2,30})(?=\s+#(?:AI)?[短漫][剧劇](?:\s|$))/iu

/**
 * Check for a closing title mark, a drama label or the 加 in an extended edition (加长版).
 */
export const RE_CHINESE_HEADING_HINT = /[》剧劇加]/u

/**
 * Capture the season and episode codes following a quoted title.
 */
export const RE_QUOTED_SEASON_EPISODE = /》\s*S(\d{1,2})\s*EP(\d{1,3})\b/iu

/**
 * Capture the extended episode label before its timed bonus special.
 */
export const RE_BUNDLED_SPECIAL =
  /(EP\d{1,3}加长版|加长版EP\d{1,3})\s*(?:搭配|\+)\s*\d{1,3}(?:min|分钟)特别篇/iu

/**
 * Capture an unquoted Han title touching a unitless range before a full-release label.
 * Exclude score labels and leave both numbers for the shared episode range parser.
 */
export const RE_DRAMA_RANGE_HEADING =
  /^([\p{Script=Han}]{2,60})(?<!比分|比[数數])(?=\d{1,3}\s*[-~至到]\s*\d{1,3}\s+(?:全集|完结|完整版))/u

/**
 * Capture the leading tags and the Han title before an EP code in a drama heading.
 */
export const RE_TAG_PREFIXED_DRAMA =
  /^((?:#[^#\s]+\s+)+)([\p{Script=Han}]{2,60})(?=\s+EP\d{1,4}\b)/iu

/**
 * Capture the optional publisher and unquoted series before a parenthesized edition and episode.
 */
export const RE_DRAMA_EDITION_HEADING =
  /^([\p{L}]{1,12}[短漫][剧劇]\s*\|\s*)?([\p{Script=Han}]{2,60})\s*\((?:成人|未[删刪][减減]|高清|完整|[导導]演剪[辑輯])版\)(?=\s*(?:第[0-9一二三四五六七八九十百零〇两]{1,6}集|EP\d+))/iu

/**
 * Capture the opening title before a comma and an episode with an explicit story update.
 */
export const RE_DRAMA_STORY_UPDATE =
  /^([\p{Script=Han}]{2,60}),\s*(?=第[0-9一二三四五六七八九十百零〇两]{1,6}集\s*(?:故事|[剧劇]情)已更新)/u

/**
 * Capture the ordinal after 其 when a quoted drama title ends with a standalone installment marker.
 * Allow a sentence ending before tags or whitespace, keeping enumeration commas outside the rule.
 */
export const RE_DRAMA_INSTALLMENT =
  /》\s*其([0-9一二三四五六七八九十百零〇两]{1,6})(?=[。!]?(?:$|[\s#]|\p{Extended_Pictographic}))/gu

/**
 * Capture speech inside corner quotes after a reporting verb, keeping both words and numbers visible.
 */
export const RE_DRAMA_DIALOGUE =
  /(?<=(?:[说說]道?|[问問]|回答|答道)了?[:\s]?)「([^「」\n]+)」/gu

/**
 * Match the attribution boundary between a shared video heading and the author's hashtags.
 * Account mentions have already been removed.
 */
export const RE_SHARE_ATTRIBUTION = /\s+via\s+(?=#)/iu

/**
 * Capture the first installment ordinal without sharing the global replacement cursor.
 */
export const RE_FIRST_DRAMA_INSTALLMENT = new RegExp(
  RE_DRAMA_INSTALLMENT.source,
  'u',
)

/**
 * Capture the leading Han title and the spaced episode label inside the same title marks.
 */
export const RE_ENCLOSED_DRAMA_EPISODE =
  /^《([\p{Script=Han}]{2,60})\s+(第[0-9一二三四五六七八九十百零〇两]{1,6}集)》/u

/**
 * Capture the opening title with any emoji prefix, then the episode before a profile link prompt.
 */
export const RE_PROFILE_FULL_EPISODE =
  /^([\p{Extended_Pictographic}\uFE0F\s]*《[^《》\n]+》)[ \t]*([1-9]\d{0,2})(?=[ \t]*完整版主页)/u

/**
 * Capture the title tag before the uncut edition badge on a complete series.
 */
export const RE_UNCUT_SERIES_TAG =
  /^#([^#\s〖〗]{2,60})〖未删减版〗(?=\s*全集)/u

/**
 * Capture a parenthesized Chinese title, including letters and digits, before a colon and episode label.
 */
export const RE_PARENTHESIZED_DRAMA =
  /^\((\p{Script=Han}[\p{Script=Han}a-zA-Z0-9]{1,59})\)\s*:\s*(?=第\s*[0-9一二三四五六七八九十百零〇两]{1,6}\s*集)/u

/**
 * Capture the series and its colon-delimited arc as one title before a numbered episode.
 */
export const RE_DRAMA_ARC =
  /^(?=[\p{Script=Han}:]{2,60}\s)(\p{Script=Han}{2,}:\p{Script=Han}+篇)\s+(?=第\s*[0-9一二三四五六七八九十百零〇两]{1,6}\s*集)/u

/**
 * Capture two episode numbers joined by an ampersand after a quoted title.
 */
export const RE_PAIRED_DRAMA_EPISODES =
  /》\s*第\s*(\d{1,4})\s*&\s*(\d{1,4})\s*集/u

/**
 * Capture the initial title tag and hyphenated EP number enclosed in book marks.
 */
export const RE_ENCLOSED_TAG_EPISODE =
  /^《#([\p{Script=Han}]{2,60})\s+EP-(\d{1,4})》/iu

/**
 * Capture the title and hyphenated EP number before the series update badge.
 */
export const RE_SERIES_UPDATE_EPISODE =
  /^([\p{Script=Han}]{2,60})\s+EP-(\d{1,4})\s*〖全系列更新〗/iu
