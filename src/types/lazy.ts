import type { LANGUAGE, OPTIONAL_LANGUAGES } from '../constants/language.ts'
import type {
  VideoTitleOptions,
  VideoTitleInput,
  VideoTitleResult,
} from './public.ts'

/**
 * Language ID. `zh` selects the always-active shared model, while `en` and `ja` select separate character weights.
 */
export type VideoTitleLanguage = (typeof LANGUAGE)[keyof typeof LANGUAGE]

/**
 * Languages with separate weights that can be loaded on demand.
 */
export type OptionalVideoTitleLanguage = (typeof OPTIONAL_LANGUAGES)[number]

/**
 * Detection rules for one language. Any condition can trigger detection.
 */
export interface LanguageDetectionOptions {
  /**
   * Minimum kana or English letter count. Pass `undefined` explicitly to disable this check.
   */
  minChars?: number | undefined
  /**
   * Minimum English word count. Pass `undefined` explicitly to disable this check.
   */
  minWords?: number | undefined
  /**
   * Minimum fraction of Unicode letters in the target script, from 0 to 1. Pass `undefined` explicitly to disable this check.
   */
  minRatio?: number | undefined
  /**
   * Minimum target characters for the ratio check. Defaults to 1 for Japanese and 4 for English.
   */
  minRatioChars?: number
  /**
   * Replace the default patterns. An empty array removes all default patterns.
   */
  patterns?: readonly RegExp[]
  /**
   * Append patterns to the default or custom list. Any match triggers detection.
   */
  extraPatterns?: readonly RegExp[]
}

/**
 * Language weight loading policy for the asynchronous entry point.
 */
export interface VideoTitleLanguageOptions {
  /**
   * Languages loaded at creation and used for every prediction.
   *
   * @default ['zh', 'en']
   */
  preload?: readonly VideoTitleLanguage[]
  /**
   * Languages used only when detected.
   *
   * @default ['ja']
   */
  dynamic?: readonly VideoTitleLanguage[]
  /**
   * Per-language rule overrides. Omitted fields retain language defaults.
   */
  detection?: Partial<
    Record<OptionalVideoTitleLanguage, LanguageDetectionOptions>
  >
  /**
   * Override built-in detection by returning matching languages for cleaned text.
   */
  detect?: (text: string) => readonly VideoTitleLanguage[]
}

/**
 * The asynchronous extractor supports all synchronous acceptance criteria.
 */
export interface AsyncVideoTitleOptions extends VideoTitleOptions {
  /**
   * Preloading, on-demand loading, and detection settings.
   */
  languages?: VideoTitleLanguageOptions
}

/**
 * Same result as synchronous extraction. The promise rejects if loading fails.
 */
export interface AsyncVideoTitleExtractor {
  /**
   * Wait for the required language weights before extracting from this post.
   *
   * @param input - Post associated with the video
   * @returns Accepted model result or fallback reason
   */
  (input: VideoTitleInput): Promise<VideoTitleResult>
  /**
   * Wait for selected languages without changing detection rules or resident languages.
   *
   * @example
   * ```typescript
   * import { createAsyncVideoTitleExtractor, LANGUAGE } from 'video-title-extractor/lazy'
   * const extract = createAsyncVideoTitleExtractor()
   * await extract.preload([LANGUAGE.japanese])
   * ```
   *
   * @param languages - Languages to load, defaulting to configured preload languages
   * @returns Promise that resolves when loading completes
   */
  preload(languages?: readonly VideoTitleLanguage[]): Promise<void>
  /**
   * List languages loaded by this instance.
   *
   * @example
   * ```typescript
   * import { createAsyncVideoTitleExtractor } from 'video-title-extractor/lazy'
   * const extract = createAsyncVideoTitleExtractor()
   * await extract.preload()
   * console.log(extract.loadedLanguages()) // ['zh', 'en']
   * ```
   *
   * @returns Copy of the language list ordered by zh, en, ja
   */
  loadedLanguages(): VideoTitleLanguage[]
}
