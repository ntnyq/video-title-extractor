/**
 * Capture a Korean title and dash-separated episode number.
 */
export const RE_DASHED_KOREAN_EPISODE =
  /([\p{Script=Hangul} ]{2,60}) - (\d{1,3})화(?=\s|$)/gu

/**
 * Capture the Korean name between an icon and an English subtitle label.
 */
export const RE_SUBTITLED_KOREAN_TITLE =
  /^\p{Extended_Pictographic}\uFE0F?\s*([\p{Script=Hangul} ]{2,60})\s+\(ENG SUB\)(?=\s+EP\.?\d)/iu

/**
 * Match the English subtitle label immediately before an episode code.
 */
export const RE_ENGLISH_SUBTITLE_LABEL = /\s+\(ENG SUB\)(?=\s+EP\.?\d)/iu
