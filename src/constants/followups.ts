/**
 * Detect episode units or separators used in multilingual follow-ups.
 */
export const RE_MULTILINGUAL_HEADING_HINT = /[話화]|回の|🎬|。\|/u

/**
 * Capture the series and episode in a live announcement after a sentence.
 */
export const RE_LIVE_PIPE_HEADING =
  /\. ([A-Z][A-Za-z’' –-]{1,60}) \| Episode (\d+)(?= is live| 🎬 Watch)/u

/**
 * Capture the episode and title when a trailing code repeats the number.
 */
export const RE_REPEATED_PIPE_EPISODE =
  /^Episode (\d+) \| ([^|#\n]{2,70}) - ep\1\b/iu

/**
 * Capture the episode and quoted series in a live image-drama announcement.
 */
export const RE_QUOTED_LIVE_SERIES =
  /\bEP(\d+) of (?:my AI image-drama )?"([^"\n]+)" is live/iu

/**
 * Capture the episode, description and title introduced by a watch prompt.
 */
export const RE_WATCH_AFTER_EPISODE_TOTAL =
  /^Episode (\d+) of \d+: ([^#]{1,500}?)Watch ([\p{L}\d ]{2,60}):/iu

/**
 * Detect catch-up prompts, requests and next-day releases.
 */
export const RE_ENGLISH_FOLLOWUP_HINT =
  /Missed|Watch|If you want|drops tomorrow/iu

/**
 * Capture the episode and Han title preceding a camera icon.
 */
export const RE_CAMERA_EPISODE_HEADING =
  /^第(\d+)集\s+([\p{Script=Han}]{2,40})\s*🎬/u

/**
 * Capture an angle-quoted title and Korean episode number.
 */
export const RE_KOREAN_RELEASE_HEADING = /〈([^〈〉\n]{2,60})〉\s*(\d+)화 공개/u

/**
 * Capture the uppercase series, Japanese number and subtitle.
 */
export const RE_QUOTED_NUMBERED_SUBTITLE =
  /^([A-Z][A-Z ]{1,50}) 「第([一二三四五六七八九十\d]+)話:([^」]+)」/u

/**
 * Capture an English series and episode following a Chinese sentence.
 */
export const RE_PIPE_AFTER_FULL_STOP = /。\|([A-Za-z ]{2,40}) EP(\d+)/u

/**
 * Capture the katakana title and episode of an AI anime.
 */
export const RE_KATAKANA_AI_ANIME =
  /^([\p{Script=Katakana}ー]+)AIアニメ 第(\d+)話/u

/**
 * Preserve the outcome word when removing counts of attempts.
 */
export const RE_ATTEMPT_COUNT = /(誤認|失敗|成功)\d+回の/gu

/**
 * Match a quoted accusation before a Japanese episode total.
 */
export const RE_QUOTED_CHARGE =
  /罪状は「[^「」\n]+」(?=。[^「」]{0,120}全\d+話・第\d+話)/u

/**
 * Capture the repeated episode number and bracketed translated title.
 */
export const RE_BILINGUAL_PUBLICATION =
  /全\d+話・第(\d+)話公開しました。 Episode \1 〖([^〗]+)〗/u

/**
 * Capture the episode, subtitle, comic credit and final series tag.
 */
export const RE_COMIC_ADAPTATION_TAG =
  /^〖第(\d+)話〗「([^」]+)」([^#]*原作コミックス[^#]*)#([\p{L}\d]+)$/u

/**
 * Capture the current episode and intervening text before a quoted episode reference.
 */
export const RE_QUOTED_EPISODE_REFERENCE =
  /(第[一二三四五六七八九十\d]+話)([^\n]{0,300}?)第?[一二三四五六七八九十\d]+話は引用(?:元|先)/u

/**
 * Capture the release notice and text preceding tomorrow’s starting episode.
 */
export const RE_NEXT_DAY_BROADCAST =
  /(第\d+話公開されました!)([^\n]{0,80})明日\d+話から/u

/**
 * Capture the finale number repeated in the English translation.
 */
export const RE_BILINGUAL_FINALE = /第(\d+)話\/最終話\|Episode \1/iu

/**
 * Capture the current episode marker and all following text.
 */
export const RE_EPISODE_AND_FOLLOWUPS = /(\bEpisode \d+\b|第\d+集)([\s\S]*)/iu

/**
 * Match an earlier episode in a catch-up question.
 */
export const RE_MISSED_EPISODE_PROMPT =
  /Missed Episode \d+:(?=[^?]{1,80}\? Catch up)/iu

/**
 * Match the episode introducing a viewing link.
 */
export const RE_WATCH_EPISODE_LINK = /Watch Episode \d+ at\b/iu

/**
 * Match a request to share for another episode.
 */
export const RE_SHARE_FOR_EPISODE = /If you want Episode \d+, share/iu

/**
 * Match an episode scheduled to drop tomorrow.
 */
export const RE_NEXT_DAY_DROP = /EP\d+ drops tomorrow/iu

/**
 * Pipe headings, quoted episode titles and watch prompts require a field delimiter.
 */
export const RE_ENGLISH_RELEASE_FIELD_HINT = /[|":]/u
