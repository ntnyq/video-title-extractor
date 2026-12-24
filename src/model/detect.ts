import {
  DEFAULT_DYNAMIC_LANGUAGES,
  DEFAULT_LANGUAGE_DETECTION,
  DEFAULT_PRELOAD_LANGUAGES,
  LANGUAGE,
  OPTIONAL_LANGUAGES,
  RE_ENGLISH_LETTERS,
  RE_ENGLISH_WORDS,
  RE_KANA_CHARACTERS,
  RE_UNICODE_LETTERS,
} from '../constants/language.ts'
import type {
  LanguageDetectionOptions,
  OptionalVideoTitleLanguage,
  VideoTitleLanguageOptions,
} from '../types/lazy.ts'
import { cleanPostText } from '../utils/text.ts'

/**
 * Snapshot rules and exclude resident languages.
 * @param options - Language settings
 * @returns Function returning all matching languages eligible for dynamic loading
 */
export function createDetector(options: VideoTitleLanguageOptions) {
  const {
    detect,
    dynamic = DEFAULT_DYNAMIC_LANGUAGES,
    preload = DEFAULT_PRELOAD_LANGUAGES,
  } = options
  const rules = OPTIONAL_LANGUAGES.filter(
    language => dynamic.includes(language) && !preload.includes(language),
  ).map(language => {
    const rule = {
      ...DEFAULT_LANGUAGE_DETECTION[language],
      ...options.detection?.[language],
    }
    // Clone patterns so global and sticky matches preserve the caller’s lastIndex.
    const patterns = [
      ...(rule.patterns ?? []),
      ...(rule.extraPatterns ?? []),
    ].map(pattern => new RegExp(pattern.source, pattern.flags))

    return {
      language,
      rule: { ...rule, patterns },
    }
  })

  return (input: string) => {
    if (!rules.length) {
      return []
    }

    const text = cleanPostText(input)
    const selected = detect?.(text)

    return rules
      .filter(({ language, rule }) =>
        selected
          ? selected.includes(language)
          : matchesLanguage(text, language, rule),
      )
      .map(({ language }) => language)
  }
}

/**
 * Try patterns first, then word counts, character counts, or letter ratios.
 * @param text - Cleaned post
 * @param language - Language to detect
 * @param rule - Complete rule for this language
 * @returns Whether any condition matches
 */
function matchesLanguage(
  text: string,
  language: OptionalVideoTitleLanguage,
  rule: LanguageDetectionOptions,
) {
  if (matchesPattern(text, rule.patterns)) {
    return true
  }

  const english = language === LANGUAGE.english

  if (
    english
    && rule.minWords !== undefined
    && countMatches(text, RE_ENGLISH_WORDS) >= rule.minWords
  ) {
    return true
  }

  const count = countMatches(
    text,
    english ? RE_ENGLISH_LETTERS : RE_KANA_CHARACTERS,
  )

  if (rule.minChars !== undefined && count >= rule.minChars) {
    return true
  }

  return matchesRatio(text, count, rule)
}

/**
 * Start at the beginning so global patterns never reuse the previous post’s offset.
 * @param text - Cleaned post
 * @param patterns - Language-specific patterns
 * @returns Whether any pattern matches
 */
function matchesPattern(text: string, patterns: readonly RegExp[] = []) {
  for (const pattern of patterns) {
    pattern.lastIndex = 0

    if (pattern.test(text)) {
      return true
    }
  }

  return false
}

/**
 * Count only letters in the denominator so punctuation, emoji, and digits do not dilute kana ratios.
 * @param text - Cleaned post
 * @param count - Target language character count
 * @param rule - Ratio and minimum character count
 * @returns Whether the ratio threshold is met
 */
function matchesRatio(
  text: string,
  count: number,
  rule: LanguageDetectionOptions,
) {
  if (rule.minRatio === undefined || count < (rule.minRatioChars ?? 1)) {
    return false
  }

  const total = countMatches(text, RE_UNICODE_LETTERS)

  return total > 0 && count / total >= rule.minRatio
}

/**
 * Count global matches, defaulting to zero.
 * @param text - Normalized post text
 * @param pattern - Global letter or word pattern
 * @returns Match count
 */
function countMatches(text: string, pattern: RegExp) {
  return text.match(pattern)?.length ?? 0
}
