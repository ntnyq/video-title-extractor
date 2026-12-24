/**
 * Capture the Chinese title before a complete AI drama release.
 */
export const RE_FULL_DRAMA_ANNOUNCEMENT =
  /^AI短剧\s+([\p{Script=Han}]{2,30})\s+(?=全集放送|爆火全网[^\n]{0,50}全集在线)/iu

/**
 * Match quoted text preceding a double release notice.
 */
export const RE_DOUBLE_RELEASE_QUOTE = /「[^「」\n]{2,20}」(?=双更模式)/u

/**
 * Capture the tag-confirmed series, episode number and video edition subtitle.
 */
export const RE_TAGGED_VIDEO_EDITION =
  /^\p{Extended_Pictographic}\uFE0F?\s*([^\s「」『』]{2,40})\s+第(\d+)話動画版[「『]([^「」『』\n]+)[」』](?=[\s\S]*#\1(?:\s|$))/u

/**
 * Capture the episode number and series before an availability or genre statement.
 */
export const RE_EPISODE_OF_ANNOUNCEMENT =
  /\bEpisode (\d+) of ([A-Za-z\d][A-Za-z\d’' -]{1,59})(?= is here\b|, an? [^,\n]{1,40} series\b)/u

/**
 * Capture the episode, total and series preceding a hashtag.
 */
export const RE_EPISODE_TOTAL_HEADING =
  /^[^《》\n]{1,60}? Episode (\d+) of (\d+) · ([A-Za-z][A-Za-z' -]{1,59})\s+#/u

/**
 * Capture the series and episode inside a quoted dash-separated heading.
 */
export const RE_QUOTED_EPISODE_ANNOUNCEMENT =
  /["“]([A-Za-z\d][A-Za-z\d ’'-]{1,59}) [-–—] Episode (\d+)["”]/u

/**
 * Capture the sentence boundary, series and episode before a live notice.
 */
export const RE_LIVE_EPISODE_ANNOUNCEMENT =
  /([!?])\s+([A-Z][A-Za-z' -]{1,58}) - Episode (\d+)(?= is now live)/iu

/**
 * Capture the separator, series and episode before a follow invitation.
 */
export const RE_FREE_EPISODE_ANNOUNCEMENT =
  /([.!?]|\p{Extended_Pictographic})\s+([A-Z][A-Za-z’' -]{1,59}) EP(\d+)(?= Follow us for more free episodes)/u

/**
 * Capture the English title confirmed by a hashtag after its Korean translation.
 */
export const RE_TAGGED_KOREAN_DRAMA =
  /\[AI [A-Z ]*DRAMA\]\s+([A-Z]{2,30}) - [\p{Script=Hangul} ]+\|\s*(?=EP\.\d+[^\n]*#\1\b)/u

/**
 * Match the episode after a marked title to locate later announcements.
 */
export const RE_ANNOUNCED_EPISODE = /》\s*(?:EP|Episode)\s*\d+\b/iu

/**
 * Match next-day announcements with an explicit episode number.
 */
export const RE_TOMORROW_EPISODE = /\bEpisode \d+ tomorrow\b/giu

/**
 * Detect English announcements, follow invitations, Korean credits or marked release schedules.
 */
export const RE_ANNOUNCEMENT_HINT = / of |[-–—] Episode | Follow us|\[AI |》/iu
