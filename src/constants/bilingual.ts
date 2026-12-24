/**
 * Detect the AI BL genre hashtag.
 */
export const RE_AI_BL_TAG = /#AIBL\b/iu

/**
 * Identify the introduction to a complete episode list.
 */
export const RE_COMPLETE_LIST_INTRO = /全集如下/u

/**
 * Capture the Han translation after a leading English title.
 */
export const RE_TRANSLATED_HAN_NAME =
  /^[A-Za-z][A-Za-z0-9'’,!? .-]{2,100}\s+([\p{Script=Han},!?]{2,45})(?=\s)/u

/**
 * Capture the English title between AI BL tags and an episode code.
 */
export const RE_AI_BL_TAGGED_TITLE =
  /^#AIBL\s+(?:\[BL\]\s*)?#[^\s|]+\s*\|?\s*([A-Za-z][A-Za-z0-9'’ .-]{1,60}?)\s+(?=EP\.?\d)/iu

/**
 * Capture the Han title before a dash-separated translation.
 */
export const RE_DASH_TRANSLATED_TITLE =
  /^([\p{Script=Han}]{2,40})\s+-\s+[A-Za-z '’-]{2,60}\s+[–—-]\s*(?=EP\d)/u

/**
 * Capture the uppercase name and episode code before an immediate release notice.
 */
export const RE_UPPERCASE_OUT_NOW =
  /(?:^|\s)([A-Z][A-Z ]{2,58})\s+(EP\s*\d+)\s+is OUT NOW\b/u

/**
 * Identify bilingual BL drama introductions.
 */
export const RE_BL_DRAMA_LABEL = /(?:AI BL Drama|BL Drama\s*\|)/iu

/**
 * Preserve the preceding character and capture the uppercase title before a dotted code.
 */
export const RE_UPPERCASE_AFTER_HAN =
  /([\p{Script=Han}?!])([A-Z][A-Z ]{1,58})\s+\|?\s*(?=EP\.\d)/u

/**
 * Capture the bracketed Korean name preceding an episode code.
 */
export const RE_BRACKETED_HANGUL_TITLE =
  /\[([\p{Script=Hangul} ]{2,60})\]\s*(?=EP\.?\d)/u

/**
 * Capture the last Korean character and the uppercase translation before a pipe.
 */
export const RE_UPPERCASE_AFTER_HANGUL =
  /(\p{Script=Hangul})\s+([A-Z][A-Z ]{1,58})\s+\|\s*(?=EP\.\d)/u

/**
 * Capture the name between a drama label and a period before an episode code.
 */
export const RE_DRAMA_PIPE_TITLE =
  /Drama\s*\|\s*([A-Za-z '’-]{2,60})\.(?=EP\d)/iu
