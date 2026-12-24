/**
 * Match digits touching a hashtag-confirmed title while excluding time, date, currency, and count units.
 */
export const RE_ATTACHED_EPISODE_NUMBER =
  /^\d{1,3}(?=\s+(?!\s|分|秒|小时|年|月|日|元|万|部|集)|,|了)/u

/**
 * Match a two- or three-digit number separated from a hashtag-confirmed title by whitespace.
 */
export const RE_SEPARATED_EPISODE_NUMBER = /^\s+\d{2,3}(?=\s|,|了)/u

/**
 * Capture the current season and intervening text before an included complete season.
 */
export const RE_BONUS_SEASON =
  /(第[\d一二三四五六七八九十]+季[\s\S]{0,50}?)附第[\d一二三四五六七八九十]+季全集/u

/**
 * Capture a quoted title and its trailing Chinese season marker separately.
 */
export const RE_EMBEDDED_SEASON =
  /《([^《》\n]+?)(第[\d一二三四五六七八九十]+季)》/u

/**
 * Find the first compact season marker for comparison with later hashtags.
 */
export const RE_RELEASE_SEASON = /第[\d一二三四五六七八九十]+季/u

/**
 * Capture a title, season, and episode repeated verbatim in a quoted release heading.
 */
export const RE_REPEATED_SEASON_RELEASE =
  /^([^《》\n]{1,60})(第[\d一二三四五六七八九十]+季)\s*(\d+)集更了《\1》\2\s*\3\s*集/u

/**
 * Match hashtags ending in a season marker for comparison with the release season.
 */
export const RE_SEASON_HASHTAG =
  /#[^#\s]*第[\d一二三四五六七八九十]+季(?=\s|$)/gu

/**
 * Capture the title boundary and optional season, then a number followed by release text or punctuation.
 */
export const RE_UNLABELED_RELEASE_NUMBER =
  /(》(?:第[\d一二三四五六七八九十]+季)?\s*)(\d{2,3})(?=上新|了\s|[,|]|\s+(?!分|秒|小时|年|月|日|点|时|万|元|集|话|回|季|期|部|天|周)\p{Script=Han}|\p{Extended_Pictographic})/iu

/**
 * Capture the title, current part, total parts, and trailing text mentioning more episodes.
 */
export const RE_EPISODE_PART_FRACTION =
  /^([A-Za-z\d '’:-]{2,60}), part (\d+)\/(\d+)\b(.*\bmore episodes\b)/iu

/**
 * Capture the current episode and story, then the number in a follow request or release preview.
 */
export const RE_NEXT_EPISODE_PROMPT =
  /(\bepisode\s+(\d+)\b)([^《》\n]{0,400}?)(?:Follow\s+for Episode (\d+)|Episode (\d+) coming)\b/iu

/**
 * Capture the series and episode when the finale number equals the total.
 */
export const RE_FINALE_FRACTION =
  /(?:^|(?<=[.!?]\s|\p{Extended_Pictographic}\s))([A-Z][A-Za-z’' ]{1,60}) · EP\. (\d+)\/\2 THE FINALE\b/u

/**
 * Split trailing digits from a quoted name only when the hashtag repeats the name without them.
 */
export const RE_TAG_CONFIRMED_EPISODE =
  /^《([^\d《》\n]{2,60})([1-9]\d{0,2})》(?=[\s\S]*#\1\s+#AI短剧)/iu

/**
 * Availability statements that precede a review of another work.
 */
export const PRE_REVIEW_RELEASE_PHRASES: readonly string[] = [
  ' is out now',
  ' is now streaming',
  ' is now available',
]

/**
 * Labels for promotional images from an upcoming episode.
 */
export const PREVIEW_IMAGE_LABELS: readonly string[] = [
  'preview image',
  'preview still',
  'preview photo',
  'preview shot',
  'preview cut',
]

/**
 * Terms that signal a delay or hiatus in a schedule notice.
 */
export const SCHEDULE_INTERRUPTION_TERMS: readonly string[] = [
  'no broadcast',
  'hiatus',
  'postponed',
  'delayed',
]

/**
 * Detect advance dates, rehearsals and production announcements.
 */
export const RE_ADVANCE_NOTICE =
  /[將将]在\d{4}年\d+月\d+日|次回予告|制作日記|背景資料|の台本もできて|リハーサル風景|第\d+話は\d+月\d+日|공개에 앞서|Official Teaser|save the date|premieres worldwide|full episode goes live|第\d+話目制作中|使われなかった|#videotutorial|^Recreate EP\d+|^END OF EPISODE \d+ NEXT WEEK/iu

/**
 * Match numbered development or production logs.
 */
export const RE_PRODUCTION_LOG =
  /(?:开发|開發|制作|製作)日[志誌记記]\s*第\d+期/u

/**
 * Identify related media, production notes and promotions for other releases.
 */
export const RE_RELATED_CONTENT =
  /角色[视視][觉覺][图圖]|正在热播中\s*完整版链接|切り抜き|#AI漫画|#漫画が読めるハッシュタグ|後製就會上架|制作記録|漫画『|第\d+卷|同時視聴|第\d+話:\d+月|予告編|第\d+部より|即[将將].{0,8}登[场場]|メインテーマ/u

/**
 * Detect previews, highlights and upcoming episodes in an announcement.
 */
export const RE_EPISODE_PREVIEW =
  /\bEP(?:isode|\.)?\s*\d+\s+(?:part [IVX0-9]+\s+)?coming soon\b|\bHighlights?\b|\bSpecial\s+EP\.?\s*\d|외전|ᴄʟɪᴘ|\b(?:clips?(?=\s+(?:from|of|watch)\b|$)|trailer|music series|can[’']t wait for|who is ready for|ep(?:isode|\.)?\s*\d+ is coming|tomorroww*(?!,)|teaser|glimpse|upscaled|currently in production)\b/iu

/**
 * Match a bracketed Japanese story arc before an episode code.
 */
export const RE_ARC_EPISODE = /^〖(?:新章\s*)?[^〗]+編〗\s*ep/iu

/**
 * Match a Japanese episode number following a closing title quote.
 */
export const RE_QUOTED_JAPANESE_EPISODE = /」\s*第\d+話/u

/**
 * Detect Chinese availability wording attached to an episode.
 */
export const RE_CHINESE_EPISODE_RELEASE =
  /集(?:现在|現在)?(?:也)?(?:已经|已經|已|昨天|今天|今日)?上[线線]/u

/**
 * Match an explicit release statement for a numbered episode.
 */
export const RE_ENGLISH_EPISODE_RELEASE =
  /\bepisode\s+\d+\s+is now released\b/iu

/**
 * Match Japanese publication and streaming notices.
 */
export const RE_JAPANESE_EPISODE_RELEASE =
  /[集話]を公開いたしました|話配信開始しました|で公開されました|見放題配信中/u

/**
 * Detect title delimiters in release posts.
 */
export const RE_RELEASE_TITLE_MARK = /[《「『【〖]/u

/**
 * Match the Chinese AI drama hashtag.
 */
export const RE_AI_DRAMA_TAG = /#ai剧/iu

/**
 * Capture an available episode range and the following title.
 */
export const RE_COMPLETE_RANGE_TITLE =
  /^(\d+到\d+集)都齐了[^《\n]{0,20}《([^《》\n]+)》/u

/**
 * Capture the episode attached to a TV edition label.
 */
export const RE_TV_EDITION_NUMBER = /》(\d{1,3})TV(?=[,。\s]|更新)/iu

/**
 * Capture the number following an edition label before an update notice.
 */
export const RE_REGIONAL_EDITION_NUMBER =
  /》(?:兔|海外|国内)版(\d{1,3})(?=更新|上新)/u

/**
 * Capture a zero-padded episode immediately before a time reference.
 */
export const RE_TIMED_RELEASE_NUMBER = /》(0\d)(?=深夜|今晚|今日|凌晨)/u

/**
 * Capture the episode number before an extended version label.
 */
export const RE_EXTENDED_RELEASE_NUMBER = /》(\d{1,3})(?=\+加长)/u

/**
 * Capture the series hashtag and episode before a pipe and complete series notice.
 */
export const RE_TAGGED_COLLECTION_NUMBER =
  /^#([^\s#]+)\s+(\d{2,3})(?=\s*\|[^\n]*全集)/u

/**
 * Capture a two-part name separated by a comma before an episode code.
 */
export const RE_COMMA_SEPARATED_NAME =
  /^([\p{L}]{1,12},[\p{L}]{1,12})\s+(?=EP\.?\d)/iu

/**
 * Capture the title preceding a short drama resolution and complete series label.
 */
export const RE_HD_DRAMA_TITLE = /^([^《》#\s]{2,40}?)短剧高清\d{3,4}P全集/iu

/**
 * Capture the name before a numbered HD collection notice.
 */
export const RE_HD_COLLECTION_TITLE = /(?:^|!)([\p{L}]{2,30})\d{1,3}集高清全集/u
