import type {
  VideoTitleLanguage,
  VideoTitleLanguageOptions,
} from '../types/lazy.ts'

/**
 * Language IDs used by the asynchronous extractor.
 */
export const LANGUAGE = {
  /**
   * Chinese uses the shared model, which is always active.
   */
  chinese: 'zh',
  /**
   * English character weights.
   */
  english: 'en',
  /**
   * Japanese character weights.
   */
  japanese: 'ja',
} as const

/**
 * Detect and merge optional language weights in a stable order for model cache keys.
 */
export const OPTIONAL_LANGUAGES = [LANGUAGE.english, LANGUAGE.japanese] as const

/**
 * Report the shared model first, regardless of when optional weights finish loading.
 */
export const LANGUAGE_ORDER = [LANGUAGE.chinese, ...OPTIONAL_LANGUAGES] as const

/**
 * Load these languages at startup and use them for every prediction by default.
 */
export const DEFAULT_PRELOAD_LANGUAGES: readonly VideoTitleLanguage[] = [
  LANGUAGE.chinese,
  LANGUAGE.english,
]

/**
 * Load these languages only for matching posts by default.
 */
export const DEFAULT_DYNAMIC_LANGUAGES: readonly VideoTitleLanguage[] = [
  LANGUAGE.japanese,
]

/**
 * Supplement absolute counts for long posts with character ratios for short titles.
 */
export const DEFAULT_LANGUAGE_DETECTION: Required<
  NonNullable<VideoTitleLanguageOptions['detection']>
> = {
  /**
   * Match Japanese release phrases, kana count, or the fraction of letters that are kana.
   */
  [LANGUAGE.japanese]: {
    patterns: [/第\s*\d+\s*話/u, /配信中/u, /放送開始/u],
    minChars: 2,
    minRatio: 0.2,
  },
  /**
   * Match English word count or letter ratio. The ratio check requires at least four English letters.
   */
  [LANGUAGE.english]: { minWords: 3, minRatio: 0.5, minRatioChars: 4 },
}

/**
 * Count alphabetic runs for English word thresholds.
 */
export const RE_ENGLISH_WORDS = /[a-z]+/giu

/**
 * Count English letters for character and ratio thresholds.
 */
export const RE_ENGLISH_LETTERS = /[a-z]/giu

/**
 * Count kana and prolonged sound marks for Japanese detection.
 */
export const RE_KANA_CHARACTERS = /[\p{Script=Hiragana}\p{Script=Katakana}ー]/gu

/**
 * Count letters across scripts for the language ratio denominator.
 */
export const RE_UNICODE_LETTERS = /\p{L}/gu

/**
 * Identify Japanese character features by kana or a prolonged sound mark.
 */
export const RE_KANA_CHARACTER = /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u
