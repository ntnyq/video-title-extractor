/**
 * Maximum code points between the archive heading and the prose restatement of its range.
 */
export const MAX_ARCHIVE_CONTEXT_LENGTH = 100

/**
 * Maximum code points between the first episode label and the connector introducing the last episode.
 */
export const MAX_ARCHIVE_RANGE_GAP = 8

/**
 * Capture the series name and episode range before a collection label.
 */
export const RE_DRAMA_COLLECTION =
  /AI[短漫]剧:\s*([^#《》\s]{2,60})\s+(\d{1,4}[-–]\d{1,4})合集/iu

/**
 * Capture a leading title hashtag and both compilation endpoints, excluding drama category tags.
 * Leave trailing series totals and other episode references for the shared parser.
 */
export const RE_TAGGED_DRAMA_COLLECTION =
  /^#([\p{Script=Han}a-zA-Z0-9_]{2,60})(?<![短漫][剧劇])\s+(\d{1,4})\s*[-~–—至到]\s*(\d{1,4})\s*合集/u

/**
 * Capture the quoted title, installment, installment count, and both episode endpoints in order.
 */
export const RE_COLLECTION_HEADING =
  /^(《[^《》\n]+》)[^《》\d\n]{0,10}\|第\s*(\d+)\/(\d+)\s*回\(話\s*(\d+)[–-](\d+)\)/u

/**
 * Groups 1 to 4 mirror the installment, total, and range in groups 2 to 5 of RE_COLLECTION_HEADING.
 */
export const RE_COLLECTION_TRANSLATION =
  /Part (\d+) of (\d+) \(Ep\. (\d+)[–-](\d+)\)/iu

/**
 * Match an installment and episode range that direct viewers to a profile.
 */
export const RE_COLLECTION_PROFILE_REFERENCE =
  /第\s*\d+\s*回\(話\s*\d+[–-]\d+\)(?=在(?:同一[個个])?(?:帳號|账号|主頁|主页))/u

/**
 * Capture the title and total when the text confirms a range from episode one through that total.
 */
export const RE_COMPLETE_ARCHIVE_RANGE =
  /(《[^《》\n]+》)(\d+)集一次看完(?=[^《》\n]{0,100}从第1集.{0,8}到第\2集)/u

/**
 * Match a prose restatement of both range endpoints and keep the preceding text in group one.
 */
export const RE_REPEATED_ARCHIVE_RANGE =
  /(第(\d+)-(\d+)集[^《》\n]{0,100}?)从第\2集[^\d\n]{0,8}到第\3集/u

/**
 * Match a hashtag repeating both range endpoints and keep the preceding text in group one.
 */
export const RE_REPEATED_RANGE_HASHTAG =
  /(第(\d+)-(\d+)集[^《》\n]{0,400}?)#第\2到\3集/u

/**
 * Capture the English season and range, then the hashtag title and Chinese season for comparison.
 */
export const RE_BILINGUAL_SEASON_RANGE =
  /Season ([1-9]),\s*episode (\d+)-(\d+)\s+#[^\s#]*短剧\s+#([^#\s]+)第([一二三四五六七八九])季(?=\s|$)/iu

/**
 * Require the English and Japanese endpoints to repeat the Chinese range in groups three and four.
 */
export const RE_TRILINGUAL_EPISODE_RANGE =
  /^([\p{Script=Han}A-Za-z\d]+)同人作品([^\n]{1,80}?) (\d+)-+(\d+)话([^\n]{0,250}?)Episodes \3–\4([^\n]{0,200}?)第\3話〜第\4話/u

/**
 * Capture the complete video title, range and duration after an installment number.
 */
export const RE_NUMBERED_FULL_VIDEO =
  /^第\d+集:(《[^《》\n]+》\d+-\d+集\d+分钟(?:纯享版)?全片)/u

/**
 * Match references to the current installment in traditional Chinese.
 */
export const RE_CURRENT_INSTALLMENT = /這一回/gu

/**
 * Match corner-quoted text without a following episode marker.
 */
export const RE_UNNUMBERED_COLLECTION_QUOTE =
  /「[^「」\n]+」(?!\s*(?:第|EP|\d+集))/gu
