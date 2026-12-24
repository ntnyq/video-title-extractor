/**
 * Capture the quoted AI drama title before the total number of episodes.
 */
export const RE_DRAMA_FOOTER = /AIドラマ(『[^『』\n]+』)全\d+話/u

/**
 * Match the leading breaking-news or bad-news label in a Japanese post.
 */
export const RE_NEWS_PREFIX = /^〖[速悲]報〗/u

/**
 * Capture the episode number and quoted subtitle for pairing with a title from the footer.
 */
export const RE_EPISODE_WITH_SUBTITLE = /第(\d+)話「([^「」\n]+)」/u

/**
 * Capture both endpoints after Japanese range separators have been normalized to a hyphen.
 */
export const RE_NORMALIZED_EPISODE_RANGE = /第(\d+)話-第(\d+)話/u

/**
 * Capture the episode number of each quoted subtitle for comparison with the release range.
 */
export const RE_RANGE_SUBTITLE = /第(\d+)話「[^「」\n]+」/gu

/**
 * Detect an existing range before merging a pair of broadcast entries.
 */
export const RE_EXPLICIT_EPISODE_RANGE = /第\d+話[〜~-]第\d+話/u

/**
 * Capture two episode numbers separated by punctuation or a quoted subtitle.
 */
export const RE_BROADCAST_PAIR =
  /第(\d+)話(?:[・&]|「[^「」\n]+」\s+)第(\d+)話(?:「[^「」\n]+」)?/u

/**
 * Capture the published episode and notice text before a separate schedule change.
 */
export const RE_BROADCAST_RESCHEDULE =
  /(第\d+話YouTubeにて公開しました)\s*〖お知らせ〗([^『』第\n]{0,60})第\d+話の配信日を変更/u

/**
 * Capture the episode, series, story, and subtitle when the number before the subtitle matches the announcement.
 */
export const RE_REPEATED_ANIME_HEADING =
  /^〖AI(?:アニメ|ドラマ) 第(\d+)話 公開〗\s*『([^『』\n]+)』([^『』\n]{0,500}?)第\1話「([^「」\n]+)」/u

/**
 * Match a production update only when the new heading repeats the remade episode number.
 */
export const RE_REMADE_EPISODE =
  /^第\d+話まで作って、第(\d+)話を(?:まるごと)?作り直しました。([^『』\n]{0,160}『[^『』\n]+』)\s*新第\1話/u

/**
 * Accepted forms of “today” between consecutive episodes in a Japanese schedule.
 */
export const TODAY_MARKERS: ReadonlySet<string> = new Set([
  '今日',
  '、今日',
  ',今日',
  '。今日',
])

/**
 * Notices allowed between an episode number and a later title.
 */
export const RELEASE_NOTICE_PREFIXES: readonly string[] = [
  '無料公開',
  '・無料公開',
  'を公開しました',
]

/**
 * Labels indicating that all episodes of a season are available.
 */
export const FULL_SEASON_LABELS: readonly string[] = ['全話', '一挙']

/**
 * Release labels that distinguish a quoted episode subtitle from a series title.
 */
export const SUBTITLE_RELEASE_LABELS: readonly string[] = ['配信中', '公開']

/**
 * Ongoing broadcasts and releases that support an unquoted series name.
 */
export const CURRENT_BROADCAST_LABELS: readonly string[] = [
  '配信中',
  '放送中',
  '公開中',
]

/**
 * Availability notices that confirm today’s episode in a two-day schedule.
 */
export const TODAY_RELEASE_LABELS: readonly string[] = [
  '公開しました',
  '配信中',
  '公開中',
]

/**
 * Capture the episode label and number when the recap precedes the same episode’s opening.
 */
export const RE_RECAP_BEFORE_SAME_EPISODE =
  /(第(\d+)話\d?\s+)前回(?:\(引用\))?までのあらすじ(?=[\s\S]*?第\2話開始)/u

/**
 * Capture the text ending in a title quote between decorative slashes.
 */
export const RE_SLASH_FRAMED_TITLE =
  /^\/[ \t]*([^/\\\n]*』)[ \t]*\\(?=\s*第\d+話)/mu

/**
 * Capture Japanese season ordinals before the period suffix.
 */
export const RE_SEASON_PERIOD = /(第[\d一二三四五六七八九十]+)期/gu

/**
 * Capture the episode label and its sequence of quoted subtitles.
 */
export const RE_BRACKETED_SUBTITLES =
  /〖(第\d+話)\s*((?:「[^「」\n]+」\s*)+)〗/gu

/**
 * Capture the repeated episode number, subtitle and series tag after a video prompt.
 */
export const RE_REPEATED_RELEASE_TAG =
  /^〖第(\d+)話公開[^〗]*〗\s*第\1話「([^「」\n]+)」公開!\s*▼動画はこちら\s+#([^#\s]+)(?=\s|$)/u

/**
 * Capture the numbered drama or anime announcement before a YouTube badge.
 */
export const RE_YOUTUBE_EDITION =
  /((?:ドラマ|アニメ)「[^「」\n]+」[^\n]*第[\d一二三四五六七八九十]+話[^\n]*)〖YouTube〗$/iu

/**
 * Capture the name between an AI genre badge and a Japanese episode number.
 */
export const RE_AI_GENRE_TITLE =
  /^〖AI(?:アニメ|ドラマ)〗([^『』「」\n]{2,60}?)\s+(?=第\d+話)/u

/**
 * Match dialogue followed by a speech verb.
 */
export const RE_QUOTED_SPEECH = /「[^「」\n]+」(?=と(?:怒|言|叫|話|囁))/gu

/**
 * Capture the name before a possessive AI anime label.
 */
export const RE_POSSESSIVE_ANIME_TITLE =
  /^([^\s『』「」]{2,60})のAIアニメ\s+(?=第\d+話)/u

/**
 * Capture the name preceding a short series label.
 */
export const RE_SHORT_SERIES_TITLE =
  /^([^\s『』「」]{2,60})\s+短編シリーズ(?=第)/u

/**
 * Capture the series, episode ordinal and subtitle in double corner quotes.
 */
export const RE_DOUBLE_QUOTED_SUBTITLE =
  /(『[^『』\n]+』)\s*(第[\d一二三四五六七八九十]+)話『([^『』\n]+)』(?!\s*第)/u

/**
 * Capture the quoted episode range preceding a publication notice.
 */
export const RE_QUOTED_RELEASE_RANGE = /「(第\d+話[〜~]第\d+話)」公開/u

/**
 * Capture the bracketed episode label for an early release.
 */
export const RE_EARLY_RELEASE_EPISODE = /〖(第\d+話)〗を先行公開/u

/**
 * Capture both Japanese episode labels joined by a wave dash.
 */
export const RE_WAVE_EPISODE_RANGE = /(第\d+話)[〜~](第\d+話)/gu

/**
 * Match quoted subjects embedded in a plot description.
 */
export const RE_QUOTED_PLOT_REFERENCE =
  /「[^「」\n]+」(?=の姿|へと繋が|を題材に)/gu

/**
 * Match a corner-quoted field ending at whitespace or the end of the post.
 */
export const RE_STANDALONE_CORNER_QUOTE = /「[^「」\n]+」(?=\s|$)/gu

/**
 * Match a quoted YouTube channel credit.
 */
export const RE_YOUTUBE_CHANNEL = /YouTube「[^「」\n]+チャンネル」/gu

/**
 * Capture the series, episode ordinal and subtitle outside behind-the-scenes notices.
 */
export const RE_CORNER_QUOTED_SUBTITLE =
  /(『[^『』\n]+』)\s*(第[\d一二三四五六七八九十]+)話「([^「」\n]+)」(?!の裏側)/u
